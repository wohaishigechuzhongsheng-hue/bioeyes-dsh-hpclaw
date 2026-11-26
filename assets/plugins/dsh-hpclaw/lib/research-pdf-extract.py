"""Isolated, offline PyMuPDF (fitz) PDF text extractor.

Runs under `python -I`. Prints JSON `[{"page": 1, "text": "..."}, ...]` on stdout
only; redirects library diagnostics to stderr and exits non-zero with a JSON
error object on stderr for missing PyMuPDF, encrypted, oversized, or corrupted PDFs.
"""
import argparse
import contextlib
import json
from pathlib import Path
import sys

EXIT_MISSING_PYMUPDF = 10
EXIT_ENCRYPTED = 11
EXIT_OVERSIZED = 12
EXIT_CORRUPTED = 13
EXIT_INVALID_INPUT = 14

DEFAULT_MAX_BYTES = 20 * 1024 * 1024
DEFAULT_MAX_PAGES = 500
DEFAULT_MAX_CHARS = 1_500_000


def fail(code: str, message: str, exit_code: int) -> None:
    payload = {"code": code, "error": str(message)[:500]}
    sys.stderr.write(json.dumps(payload, ensure_ascii=False) + "\n")
    sys.stderr.flush()
    sys.exit(exit_code)


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("pdf_path")
    parser.add_argument("--max-bytes", type=int, default=DEFAULT_MAX_BYTES)
    parser.add_argument("--max-pages", type=int, default=DEFAULT_MAX_PAGES)
    parser.add_argument("--max-chars", type=int, default=DEFAULT_MAX_CHARS)
    try:
        args = parser.parse_args(argv)
    except SystemExit:
        fail("invalid_input", "Invalid extractor arguments", EXIT_INVALID_INPUT)
    if args.max_bytes <= 0 or args.max_pages <= 0 or args.max_chars <= 0:
        fail("invalid_input", "Limits must be positive integers", EXIT_INVALID_INPUT)
    return args


def validate_file(raw_path: str, max_bytes: int) -> Path:
    pdf_path = Path(raw_path)
    if not pdf_path.is_absolute():
        fail("invalid_input", "PDF path must be absolute", EXIT_INVALID_INPUT)
    try:
        if pdf_path.is_symlink():
            fail("invalid_input", "Symbolic link PDF paths are forbidden", EXIT_INVALID_INPUT)
        if not pdf_path.is_file():
            fail("invalid_input", "PDF file does not exist", EXIT_INVALID_INPUT)
        stat = pdf_path.stat()
    except OSError as error:
        fail("invalid_input", f"Unable to inspect PDF file: {error}", EXIT_INVALID_INPUT)

    if stat.st_size <= 0:
        fail("corrupted", "PDF file is empty", EXIT_CORRUPTED)
    if stat.st_size > max_bytes:
        fail("oversized", f"PDF file exceeds max size limit ({stat.st_size} > {max_bytes})", EXIT_OVERSIZED)

    try:
        with pdf_path.open("rb") as handle:
            head = handle.read(1024)
    except OSError as error:
        fail("invalid_input", f"Unable to read PDF file: {error}", EXIT_INVALID_INPUT)

    if b"%PDF-" not in head:
        fail("corrupted", "Missing %PDF- signature", EXIT_CORRUPTED)
    return pdf_path


def load_pymupdf():
    with contextlib.redirect_stdout(sys.stderr):
        try:
            import pymupdf as fitz  # type: ignore[import-not-found]
        except Exception:
            try:
                import fitz  # type: ignore[import-not-found]
            except Exception as error:
                fail("missing_pymupdf", f"PyMuPDF (fitz) is unavailable: {error}", EXIT_MISSING_PYMUPDF)
        if not callable(getattr(fitz, "open", None)):
            fail("missing_pymupdf", "PyMuPDF does not provide the PDF open function", EXIT_MISSING_PYMUPDF)
    return fitz


def extract_pages(pdf_path: Path, max_pages: int, max_chars: int) -> list[dict]:
    fitz = load_pymupdf()
    with contextlib.redirect_stdout(sys.stderr):
        tools = getattr(fitz, "TOOLS", None)
        if tools is not None:
            for setter_name in ("mupdf_display_errors", "mupdf_display_warnings"):
                setter = getattr(tools, setter_name, None)
                if callable(setter):
                    try:
                        setter(False)
                    except Exception:
                        pass

        doc = None
        try:
            doc = fitz.open(filename=str(pdf_path), filetype="pdf")
        except Exception as error:
            text = str(error).lower()
            if "password" in text or "encrypt" in text:
                fail("encrypted", f"Encrypted PDF refused: {error}", EXIT_ENCRYPTED)
            fail("corrupted", f"Unable to open PDF: {error}", EXIT_CORRUPTED)

        try:
            if getattr(doc, "needs_pass", False):
                fail("encrypted", "PDF requires a password and cannot be indexed", EXIT_ENCRYPTED)

            page_count = int(getattr(doc, "page_count", len(doc)))
            if page_count <= 0:
                fail("corrupted", "PDF contains no readable pages", EXIT_CORRUPTED)
            if page_count > max_pages:
                fail("oversized", f"PDF page count exceeds limit ({page_count} > {max_pages})", EXIT_OVERSIZED)

            pages: list[dict] = []
            total_chars = 0
            for index in range(page_count):
                try:
                    page = doc.load_page(index)
                    raw_text = page.get_text("text")
                except Exception as error:
                    text = str(error).lower()
                    if "password" in text or "encrypt" in text:
                        fail("encrypted", f"Encrypted PDF page refused: {error}", EXIT_ENCRYPTED)
                    fail("corrupted", f"Failed reading page {index + 1}: {error}", EXIT_CORRUPTED)

                if not isinstance(raw_text, str):
                    continue
                cleaned = raw_text.replace("\r\n", "\n").replace("\r", "\n").replace("\x00", "").strip()
                if not cleaned:
                    continue
                total_chars += len(cleaned)
                if total_chars > max_chars:
                    fail("oversized", f"Extracted PDF text exceeds limit ({total_chars} > {max_chars})", EXIT_OVERSIZED)
                pages.append({"page": index + 1, "text": cleaned})
            return pages
        finally:
            if doc is not None:
                try:
                    doc.close()
                except Exception:
                    pass


def main(argv: list[str] | None = None) -> None:
    argv = sys.argv[1:] if argv is None else argv
    if argv == ["--check"]:
        load_pymupdf()
        pages = []
    else:
        args = parse_args(argv)
        pdf_path = validate_file(args.pdf_path, args.max_bytes)
        pages = extract_pages(pdf_path, args.max_pages, args.max_chars)
    sys.stdout.write(json.dumps(pages, ensure_ascii=False, allow_nan=False) + "\n")
    sys.stdout.flush()


if __name__ == "__main__":
    main()
