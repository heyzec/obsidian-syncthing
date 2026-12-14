# obsidian-syncthing

Generates Syncthing .stignore files from MD file tags.

Used as a workaround to share a whitelisted subset of files between two vaults.

## Usage

1. Generate the ignore file with `Refresh syncthing ignore files` command.

2. Create .stignore with contents:
```
#include .stignore-shared
*
```

## References
- https://docs.syncthing.net/users/ignoring.html
