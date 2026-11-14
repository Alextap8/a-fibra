# Proyecto A fibra

Documento de trabajo del proyecto, publicado en https://alextap8.github.io/a-fibra/

La página está cifrada con [StatiCrypt](https://github.com/robinmoisson/staticrypt): sin la contraseña no se puede leer, tampoco desde este repositorio.

`.staticrypt.json` guarda la sal del cifrado. No es secreta y conviene mantenerla igual entre versiones para que «Recordar en este dispositivo» siga funcionando al actualizar.

## Borrador de la web

En la carpeta `web/`, publicado en https://alextap8.github.io/a-fibra/web/

Las cuatro páginas (portada, aviso legal, privacidad y cookies) están cifradas con la misma contraseña y la misma sal que el documento, así que quien ya tiene marcado «Recordar en este dispositivo» en uno entra en el otro sin escribirla. Los estilos, las tipografías, el icono y el código del formulario van sin cifrar y no llevan contenido de la web.
