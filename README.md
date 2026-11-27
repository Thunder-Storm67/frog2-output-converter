# FROG2 Output Converter
 
A small Python script that cleans up the SDF output of [FROG2](https://bioserv.rpbs.univ-paris-diderot.fr/services/FROG2/) (FRee Online druG conformation generation). It:
 
1. **Removes conformers**: keeps only the first record for each molecule identifier (`mol1`, `mol2`, `mol3`, ...).
2. **Renames compounds**: replaces the generic `molN` title with the real compound name, read from a plain text file.
This is handy when you submitted a list of compounds to FROG2, got back many conformations per molecule under generic names, and want one properly named structure per compound for docking or other downstream work.
 
## How it works
 
FROG2 labels its output records with the identifier of the input molecule (`mol1`, `mol2`, ...). All records that start with the same identifier are treated as conformations of the same compound.
 
For every identifier, the script:
 
- keeps the **first** record only and discards the rest,
- replaces the record's title line with the matching line from your names file (`mol1` gets line 1, `mol2` gets line 2, and so on).
Everything else in the record (atoms, bonds, properties) is left untouched.
 
## Requirements
 
- Python 3.6 or newer
- No third-party packages (standard library only)
## Usage
 
```
python frog2_converter.py <frog2_output.sdf> <names.txt> <cleaned.sdf>
```
 
| Argument | Description |
|---|---|
| `frog2_output.sdf` | The SDF file produced by FROG2 (input) |
| `names.txt` | Text file with one compound name per line, in the same order as the molecules submitted to FROG2 |
| `cleaned.sdf` | Name of the output file to create (must differ from the input) |
 
### Example
 
`names.txt`:
 
```
Aspirin
Ibuprofen
Paracetamol
```
 
Run:
 
```
python frog2_converter.py frog2_output.sdf names.txt cleaned.sdf
```
 
Result: `cleaned.sdf` contains three records titled `Aspirin`, `Ibuprofen` and `Paracetamol`, one per compound, with all extra conformers removed.
 
## Input format notes
 
- **Names file**: one name per line. Blank lines are ignored. Do not include a header line, because it would shift every name by one.
- **Order matters**: line *N* of the names file must correspond to `molN`, i.e. the *N*-th molecule you submitted to FROG2.
- **SDF file**: records must be separated by `$$$$` lines (standard SDF), and each record's title (first line) must begin with `mol` followed by a number.
## Warnings and edge cases
 
The script prints a warning instead of stopping when it hits something unexpected:
 
- A record title that does not start with `molN` is skipped.
- If there are more molecules than names, the extra molecules keep their original `molN` title.
At the end it prints a summary of how many records were read and how many compounds were written.
 
## Troubleshooting
 
**"Done: 0 records read, 0 compounds written"**
The input file was empty or could not be read. Check that:
 
- the file is not 0 bytes and is not compressed (for example `.sdf.gz` must be unzipped first),
- you passed the FROG2 output as the first argument and a *different* file name as the output, so the input is never overwritten.
**Names are shifted or wrong**
Check that your names file has no header line and that its order matches the order of your original FROG2 input.
Add a license of your choice (for example MIT) in a `LICENSE` file.
 
