#!/usr/bin/env python3
"""FROG2 output converter:
 - keeps only the first record of each molN identifier (drops conformers)
 - renames the record to the real compound name from a text file
"""
import re
import sys

def read_names(path):
    # one compound name per line; line 1 -> mol1, line 2 -> mol2, ...
    with open(path, encoding="utf-8") as f:
        return [line.strip() for line in f if line.strip()]

def read_sdf_records(path):
    # SDF records are separated by a line containing only "$$$$"
    with open(path, encoding="utf-8", errors="replace") as f:
        text = f.read()
    records = text.split("$$$$\n")
    return [r for r in records if r.strip()]

def convert(sdf_in, names_txt, sdf_out):
    names = read_names(names_txt)
    records = read_sdf_records(sdf_in)

    seen = set()
    kept = 0
    with open(sdf_out, "w", encoding="utf-8") as out:
        for rec in records:
            lines = rec.split("\n")
            title = lines[0].strip()          # first line = molecule name

            m = re.match(r"(mol\d+)", title, re.IGNORECASE)
            if not m:
                print(f"Warning: unrecognised title '{title}', skipped")
                continue

            ident = m.group(1).lower()        # e.g. mol12
            if ident in seen:                 # conformer of an earlier compound
                continue
            seen.add(ident)

            idx = int(ident[3:]) - 1          # mol1 -> names[0]
            if idx >= len(names):
                print(f"Warning: no name for {ident}, keeping original title")
                new_name = title
            else:
                new_name = names[idx]

            lines[0] = new_name
            out.write("\n".join(lines).rstrip("\n") + "\n$$$$\n")
            kept += 1

    print(f"Done: {len(records)} records read, {kept} compounds written -> {sdf_out}")

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python frog2_converter.py frog2_output.sdf names.txt cleaned.sdf")
        sys.exit(1)
    convert(*sys.argv[1:])
