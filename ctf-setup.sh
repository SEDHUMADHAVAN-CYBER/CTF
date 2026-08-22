#!/bin/bash

################################################################################
# CTF Reverse Engineering & Binary Analysis Toolkit
# Installs all necessary tools for solving CTF challenges
################################################################################

set -e

echo "=========================================="
echo "CTF Toolkit Installation Script"
echo "=========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Detect OS
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
    DISTRO=$(lsb_release -si 2>/dev/null || echo "unknown")
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
else
    OS="unknown"
fi

echo -e "${YELLOW}Detected OS: $OS ($DISTRO)${NC}"
echo ""

# Check if running with sudo for Linux
if [[ "$OS" == "linux" && $EUID -ne 0 ]]; then
    echo -e "${RED}This script must be run as root on Linux${NC}"
    echo "Re-run with: sudo bash ctf-setup.sh"
    exit 1
fi

################################################################################
# Core Development Tools
################################################################################
echo -e "${GREEN}[1/7] Installing Core Development Tools...${NC}"

if [[ "$OS" == "linux" ]]; then
    apt-get update
    apt-get install -y \
        build-essential \
        git \
        curl \
        wget \
        vim \
        nano \
        htop
elif [[ "$OS" == "macos" ]]; then
    brew install git curl wget vim nano
fi

################################################################################
# Binary Analysis Tools
################################################################################
echo -e "${GREEN}[2/7] Installing Binary Analysis Tools...${NC}"

if [[ "$OS" == "linux" ]]; then
    apt-get install -y \
        binutils \
        gdb \
        gdbserver \
        ltrace \
        strace \
        objdump \
        readelf \
        file \
        hexdump \
        xxd
elif [[ "$OS" == "macos" ]]; then
    brew install binutils gdb lldb
fi

################################################################################
# Python & Cryptography Tools
################################################################################
echo -e "${GREEN}[3/7] Installing Python & Crypto Tools...${NC}"

if [[ "$OS" == "linux" ]]; then
    apt-get install -y \
        python3 \
        python3-pip \
        python3-dev
elif [[ "$OS" == "macos" ]]; then
    brew install python3
fi

# Install Python packages
pip3 install --upgrade pip
pip3 install \
    pycryptodome \
    pwntools \
    z3-solver \
    angr \
    capstone \
    keystone-engine \
    unicorn

################################################################################
# Reverse Engineering Frameworks
################################################################################
echo -e "${GREEN}[4/7] Installing Reverse Engineering Frameworks...${NC}"

if [[ "$OS" == "linux" ]]; then
    apt-get install -y radare2
elif [[ "$OS" == "macos" ]]; then
    brew install radare2
fi

# Install Ghidra (if not already installed)
if ! command -v ghidra &> /dev/null; then
    echo -e "${YELLOW}Installing Ghidra...${NC}"
    GHIDRA_VERSION="11.0.1"
    GHIDRA_URL="https://github.com/NationalSecurityAgency/ghidra/releases/download/Ghidra_${GHIDRA_VERSION}_build/ghidra_${GHIDRA_VERSION}_PUBLIC.zip"
    
    if command -v wget &> /dev/null; then
        wget -q "$GHIDRA_URL" -O /tmp/ghidra.zip
    else
        curl -L "$GHIDRA_URL" -o /tmp/ghidra.zip
    fi
    
    unzip -q /tmp/ghidra.zip -d /opt/ 2>/dev/null || sudo unzip -q /tmp/ghidra.zip -d /opt/
    rm /tmp/ghidra.zip
    echo -e "${GREEN}Ghidra installed to /opt/${NC}"
fi

################################################################################
# Decompilers & Disassemblers
################################################################################
echo -e "${GREEN}[5/7] Installing Decompilers & Disassemblers...${NC}"

if [[ "$OS" == "linux" ]]; then
    apt-get install -y \
        clang \
        llvm
fi

pip3 install \
    Pillow \
    requests \
    beautifulsoup4

################################################################################
# Exploitation & Fuzzing Tools
################################################################################
echo -e "${GREEN}[6/7] Installing Exploitation & Fuzzing Tools...${NC}"

if [[ "$OS" == "linux" ]]; then
    apt-get install -y \
        netcat-openbsd \
        socat \
        nmap
elif [[ "$OS" == "macos" ]]; then
    brew install netcat socat nmap
fi

pip3 install \
    requests \
    urllib3

################################################################################
# Utility Scripts & Aliases
################################################################################
echo -e "${GREEN}[7/7] Setting Up CTF Utility Scripts...${NC}"

# Create CTF tools directory
mkdir -p ~/ctf-tools
cd ~/ctf-tools

echo -e "${GREEN}Installation Complete!${NC}"
echo "Utility scripts are included in this repository."
echo ""
echo "To use them:"
echo "  cd ~/ctf-tools"
echo "  ./ctf-analyze.sh <binary>"
echo "  ./ctf-crypto.py brute-xor <ciphertext>"
echo ""
echo -e "${YELLOW}Happy CTF-ing!${NC}"
