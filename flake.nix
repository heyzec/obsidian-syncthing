{
  description = "Obsidian plugin with NodeJS";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";
    pyproject-nix = {
      url = "github:pyproject-nix/pyproject.nix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    uv2nix = {
      url = "github:pyproject-nix/uv2nix";
      inputs.nixpkgs.follows = "nixpkgs";
      inputs.pyproject-nix.follows = "pyproject-nix";
    };
    pyproject-build-systems = {
      url = "github:pyproject-nix/build-system-pkgs";
      inputs.nixpkgs.follows = "nixpkgs";
      inputs.pyproject-nix.follows = "pyproject-nix";
      inputs.uv2nix.follows = "uv2nix";
    };
  };

  outputs = {nixpkgs, ...}: let
    systems = ["x86_64-linux" "aarch64-darwin"];
  in {
    devShells = nixpkgs.lib.genAttrs systems (system: let
      pkgs = nixpkgs.legacyPackages.${system};

      # Frontend node_modules built by nix from package-lock.json
      frontendDeps = pkgs.importNpmLock.buildNodeModules {
        npmRoot = ./.;
        inherit (pkgs) nodejs;
      };
    in {
      default = pkgs.mkShellNoCC {
        packages = with pkgs; [
          # Task runner (see justfile)
          just
          # JavaScript
          nodejs
          typescript-language-server
        ];

        shellHook = ''
          # Link nix-built packages into node_modules (dir stays writable).
          if [ -f package.json ]; then
            mkdir -p node_modules
            for entry in ${frontendDeps}/node_modules/* ${frontendDeps}/node_modules/.[!.]*; do
              [ -e "$entry" ] || continue
              target="node_modules/$(basename "$entry")"
              rm -rf "$target"
              ln -s "$entry" "$target"
            done
          fi

          echo "Node $(node --version)"
        '';
      };
    });
  };
}
