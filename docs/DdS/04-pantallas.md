# Pantallas

## Wireframes

Estos son los dieños abstractos de las pantallas, de tal manera que se plantean distribuciones, posiciones y tamaños de poca fidelidad para evaluar la apariencia y comodidad de los componentes.

Se divide en pantallas y componentes flotantes, dado que algunos segmentos se superponen a las pantallas de manera parcial, sin cambiar la pantalla, y puede superponerse a más de una pantalla específica. 

### Pantallas

#### Bienvenida y Preferencias iniciales

![pref_init](RUMBO-Wireframe/Pantalla1_Bienvenida.png)

#### Mapa

![mapa](RUMBO-Wireframe/Pantalla2_Mapa.png)

#### Controles y reportes de administradores

![admin](RUMBO-Wireframe/Pantalla4_Administrador.png)

#### Acerca de

![acerca de](RUMBO-Wireframe/Pantalla3_AcercaDe.png)

### Componentes flotantes

#### Navbar

![navbar](RUMBO-Wireframe/Navbar.png)

#### Búsqueda y filtrado

![mapa_sidebar](RUMBO-Wireframe/DestinosHover.png)

#### Accesibilidad

![access](RUMBO-Wireframe/AccesibilidadHover.png)

#### Información de usuario

![perfil](RUMBO-Wireframe/UsuarioHover.png)

## Flujos

### Leyendas

- --> Navegación entre pantallas.

- -.-> Apertura o invocación de un elemento superpuesto.

### Usuario

```mermaid
flowchart TD
    N[Navbar]
    A[Preferencias iniciales]
    B[Mapa]
    C[Búsqueda y filtrado]
    D[Accesibilidad]
    E[Acerca de]
    F[Inicio de sesión]
    G[Información de usuario]
    
    N ---> U{Primera vez}
    U -- Si ---> A
    U -- No ---> B
    A -.-> N
    B -.-> N
    A ---> B
    B -.-> C
    N -.-> D
    N ---> E
    E -.-> N
    N ---> Auth{Usuario autenticado}
    Auth -- No ---> F
    Auth -- Si ---> G
    
```

### Administrador

```mermaid
flowchart TD
    N[Navbar]
    A[Preferencias Iniciales]
    B[Mapa]
    C[Búsqueda y filtrado]
    D[Accesibilidad]
    E[Acerca de]
    F[Inicio de sesión]
    G[Información de usuario]
    H[Panel de administrador]

    N ---> U{Primera vez}
    U -- Si ---> A
    U -- No ---> B
    A -.-> N
    B -.-> N
    A ---> B
    B -.-> C
    N -.-> D
    N ---> E
    E -.-> N
    N ---> Auth{Usuario autenticado}
    Auth -- No ---> F
    Auth -- Si ---> G
    N ---> H
    H -.-> N
    
```

