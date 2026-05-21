# AGENTS.md

## Cursor Cloud specific instructions

### Project Overview

This is the **NVIDIA 3D Guided Generative AI Blueprint** — a Windows-only desktop pipeline combining Blender 3D with FLUX.dev generative AI models via ComfyUI and NVIDIA NIM containers. The repository contains Python installer scripts and shell scripts; there is no web server, API, or database.

### Important Caveats

- **Windows-only runtime**: The full application pipeline (`Setup.bat` → `InstallMill.py` → Blender + ComfyUI + NIM container) requires Windows with WSL2, an NVIDIA RTX GPU (4080+), Blender 4.2, and Podman in WSL. It cannot run end-to-end on Linux.
- **`InstallMill.py`** imports Windows-specific modules (`winreg`, `ctypes`, `msvcrt`) at the top level, so it cannot be directly executed on Linux. It can be syntax-checked and its functions can be analyzed via AST.
- **No automated tests** exist in the repository. Validation is limited to syntax checking, linting, and import verification.
- **No CI/CD** configuration exists.

### Development Environment

- **Python dependencies**: `pip install -r requirements.txt` (installs `requests`, `gitpython`, `huggingface-hub`, `validators`, `pynvml`).
- **Linting**: Run `flake8 --max-line-length=200 InstallMill.py package/python_files/*.py`. All findings are pre-existing style warnings; there are zero critical errors (E9/F63/F7/F82).
- **Syntax check**: `python3 -m py_compile <file>` for all `.py` files.

### Key Files

| File | Purpose |
|---|---|
| `InstallMill.py` | Main installer — parses `Install_Files.csv` manifest, downloads/clones components |
| `Setup.bat` | Windows batch entry point — elevates privileges, installs winget packages, launches `InstallMill.py` |
| `Install_Files.csv` | Manifest of components to install (winget packages, GitHub repos, local scripts) |
| `package/python_files/run_ngc_podman_flux.py` | Launches FLUX NIM container via WSL/Podman |
| `package/python_files/Install_Blender_Addons.py` | Clones ComfyUI-BlenderAI-node add-on into Blender config |
| `package/python_files/Copy_Blender_Files.py` | Copies Blender project files to user Documents |
| `package/python_files/ComfyUI_NIM_Requirements.py` | Installs NIMnodes plugin Python requirements |
| `package/shell_scripts/start_flux_container.sh` | Bash script run inside WSL to start the FLUX Podman container |
