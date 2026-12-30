# Alexis Zapia · Portfolio

[Abrir el portfolio](https://aselixcore.github.io/portfolio/)

Desarrollo Java y soporte IT. El sitio está disponible en español e inglés,
con dos demos interactivas que se ejecutan en el navegador.

- **MOIO Racing** permite probar el portal del socio y el panel del taller.
  Los datos son ficticios, se guardan en memoria y se descartan al recargar.
  La demo funciona sin conectarse al sistema de producción.
- **[JDK Launcher](https://github.com/aselixcore/JDKLauncher)** simula un
  escritorio con distintos entornos de Java. La terminal usa Rust compilado a
  WebAssembly. Los comandos se simulan dentro de la página.

## Ejecución local

Desde la raíz del repositorio, con Python 3 instalado, ejecutá lo siguiente.

```sh
python -m http.server 8732 --bind 127.0.0.1
```

Abrí [la página local](http://127.0.0.1:8732/). El servidor HTTP permite
cargar WebAssembly y las demos. El binario `core.wasm` ya está incluido.

## Desarrollo y publicación

GitHub Pages publica la raíz de la rama `main`. El sitio principal usa
`index.html`, `style.css` y `main.js`. Los puntos de entrada de las demos son
`moio-socio.html`, `moio-panel.html` y `jdk.html`.

Para recompilar la terminal tras editar `lib.rs`, usá Rust estable y rustup.

```sh
rustup target add wasm32-unknown-unknown
cargo build --release --locked --target wasm32-unknown-unknown
```

Copiá `target/wasm32-unknown-unknown/release/zapia.wasm` a `core.wasm`.

[Licencia](LICENSE) · [Créditos y licencias de los recursos](CREDITOS.txt)
