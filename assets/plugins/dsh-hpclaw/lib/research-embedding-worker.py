"""Offline, isolated EmbeddingGemma 2 worker. JSON protocol on stdout only."""
import contextlib
import hashlib
import json
import os
from pathlib import Path
import sys


def load_model(lock):
    if lock["id"] != "google/embeddinggemma-2" or lock["dimensions"] != 768:
        raise ValueError("Unsupported embedding model")
    root = Path(lock["weightsPath"]).resolve(strict=True)
    for item in lock["files"]:
        file = (root / item["path"]).resolve(strict=True)
        if root not in file.parents or hashlib.sha256(file.read_bytes()).hexdigest() != item["sha256"]:
            raise ValueError("Embedding weight integrity failed")
    import torch
    from sentence_transformers import SentenceTransformer
    precision = lock["precision"]
    if precision not in ("float32", "bfloat16"):
        raise ValueError("FP16 is not supported for EmbeddingGemma 2")
    return SentenceTransformer(
        str(root), local_files_only=True, trust_remote_code=False,
        device=lock.get("device", "cpu"),
        model_kwargs={"torch_dtype": torch.bfloat16 if precision == "bfloat16" else torch.float32},
    )


def main():
    lock = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    with contextlib.redirect_stdout(sys.stderr):
        model = load_model(lock)
    for line in sys.stdin:
        if not line.strip():
            continue
        request = {}
        try:
            request = json.loads(line)
            modality = request["modality"]
            value = request["input"]
            options = {"normalize_embeddings": True, "truncate_dim": 768, "convert_to_numpy": True}
            if modality in ("text", "code"):
                options["prompt_name"] = "Document" if request.get("purpose") == "document" else ("CodeRetrieval" if modality == "code" else "SearchQuery")
            else:
                if not isinstance(value, dict) or not Path(value["path"]).is_file():
                    raise ValueError("A validated local media file is required")
                value = {modality: value["path"]}
            with contextlib.redirect_stdout(sys.stderr):
                vector = model.encode(value, **options).tolist()
            print(json.dumps({"id": request["id"], "vector": vector}, allow_nan=False), flush=True)
        except Exception as error:
            print(json.dumps({"id": request.get("id"), "error": type(error).__name__ + ": " + str(error)[:500]}), flush=True)


if __name__ == "__main__":
    main()
