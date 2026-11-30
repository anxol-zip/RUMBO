# Pantallas

## Wireframes

Estos son los dieños abstractos de las pantallas, de tal manera que se plantean distribuciones, posiciones y tamaños de poca fidelidad para evaluar la apariencia y comodidad de los componentes.

Se divide en pantallas y componentes flotantes, dado que algunos segmentos se superponen a las pantallas de manera parcial, sin cambiar la pantalla, y puede superponerse a más de una pantalla específica. 

### Pantallas

#### Bienvenida y Preferencias iniciales

![pref_init](DdS/RUMBO-Wireframe/Pantalla%201_%20Bienvenida.png)

#### Mapa

![mapa](DdS/RUMBO-Wireframe/Pantalla%202_%20Mapa.png)

#### Controles y reportes de administradores

![admin](DdS/RUMBO-Wireframe/Pantalla%204_%20Administrador.png)

#### Acerca de

![acerca de](DdS/RUMBO-Wireframe/Pantalla%203_%20Acerca%20de.png)

### Componentes flotantes

#### Navbar

![navbar](DdS/RUMBO-Wireframe/Navbar.png)

#### Búsqueda y filtrado

![mapa_sidebar](DdS/RUMBO-Wireframe/Destinos%20Hover.png)

#### Accesibilidad

![access](DdS/RUMBO-Wireframe/Accesibilidad%20Hover.png)

#### Información de usuario

![perfil](DdS/RUMBO-Wireframe/Usuario%20Hover.png)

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

