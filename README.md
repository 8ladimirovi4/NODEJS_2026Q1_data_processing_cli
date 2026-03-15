# Data Processing CLI

Interactive CLI application for data processing: file system navigation, format conversion, counting, hashing, encryption, and log analysis.

## Requirements

- Node.js 24.10.0 or higher

## Running

```bash
npm run start
```

or

```bash
node src/main.js
```

## Using the Application

After startup, a welcome message and the current directory (default: home directory) are displayed. Enter commands in the format `<command> [arguments]` and press Enter.

**Exit:** `.exit` command or `Ctrl+C`

**Error messages:**
- `Invalid input` — unknown command or invalid arguments
- `Operation failed` — error during operation execution

## Commands

### Navigation

| Command | Description |
|---------|-------------|
| `up` | Move up one directory level |
| `cd path_to_directory` | Change to the specified directory |
| `ls` | List files and folders (folders first, then files) |

### Data Processing

| Command | Example |
|---------|---------|
| `csv-to-json` | `csv-to-json --input data.csv --output data.json` |
| `json-to-csv` | `json-to-csv --input data.json --output data.csv` |
| `count` | `count --input file.txt` |
| `hash` | `hash --input file.txt` or `hash --input file.txt --algorithm md5 --save` |
| `hash-compare` | `hash-compare --input file.txt --hash file.txt.sha256` |
| `encrypt` | `encrypt --input file.txt --output file.txt.enc --password mySecret` |
| `decrypt` | `decrypt --input file.txt.enc --output file.txt --password mySecret` |
| `log-stats` | `log-stats --input logs.txt --output stats.json` |

Paths in commands can be relative (to the current directory) or absolute.

## Example Session

```
Welcome to Data Processing CLI!
You are currently in /Users/username
> ls
data.json    [file]
src          [folder]
> cd src
You are currently in /Users/username/src
> count --input ../data.json
Lines: 12
Words: 45
Characters: 256
You are currently in /Users/username/src
> .exit
Thank you for using Data Processing CLI!
```
