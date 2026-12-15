"""Check the sequence of the # column in catalog tables."""

import re
import sys
from pathlib import Path


def check(path: Path) -> bool:
    if path.is_symlink() or not path.is_file():
        print(f"::error file={path.name}::Expected a regular catalog file.")
        return False

    expected = None
    valid = True
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        cells = line.strip().split("|", 2)
        if len(cells) != 3 or cells[0]:
            expected = None
            continue
        number = cells[1].strip()
        if number == "#":
            expected = 1
        elif expected is not None and not re.fullmatch(r":?-{3,}:?", number):
            if number != str(expected):
                print(
                    f"::error file={path.name},line={line_number}::"
                    f"Expected catalog entry #{expected} in the first column."
                )
                valid = False
                # One annotation per broken table avoids cascading errors.
                expected = None
            else:
                expected += 1
    return valid


if __name__ == "__main__":
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    names = ("README.md", "RESOURCES.md", "OFFICIAL_FIRMWARE.md")
    results = [check(root / name) for name in names]
    sys.exit(0 if all(results) else 1)
