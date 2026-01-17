# Prueba técnica: Weather Predictor
En una galaxia lejana, existen tres civilizaciones: Vulcanos, Ferengis y Betazoides. Cada civilización vive en paz en su respectivo planeta.

Dominan la predicción del clima mediante un complejo sistema informático.


## Premisas

- El planeta Ferengi se desplaza con una velocidad angular de 1 grados/día en sentido horario. Su distancia con respecto al sol es de 500Km.
- El planeta Vulcano se desplaza con una velocidad angular de 5 grados/día en sentido antihorario. Su distancia con respecto al sol es de 1000Km.
- El planeta Betazoide se desplaza con una velocidad angular de 3 grados/día en sentido horario. Su distancia con respecto al sol es de 2000Km.
- Todas las órbitas son circulares.

> **Nota sobre el sentido de giro:** Para mantener la consistencia trigonométrica estándar (círculo unitario), tratamos el sentido **antihorario** como velocidad angular positiva (+) y el sentido **horario** como negativa (-).

### Condiciones Climáticas
1. **Sequía**: Cuando los tres planetas están alineados entre sí y a su vez alineados con respecto al sol.
2. **Lluvia**: Cuando los tres planetas no están alineados (forman un triángulo) y el sol se encuentra dentro de dicho triángulo. El pico máximo de intensidad ocurre cuando el perímetro del triángulo es máximo.
3. **Condiciones Óptimas**: Cuando los tres planetas están alineados entre sí pero no están alineados con el sol.
4. **Normalidad**: Si el sol NO se encuentra dentro del triángulo formado por los planetas.

## Entregable

- Se debe desarrollar un programa que pueda predecir la siguiente información en los próximos 10 años:
  1. ¿Cuántos períodos de sequía habrá?
  2. ¿Cuántos períodos de lluvia habrá y qué día será el pico máximo de lluvia?
  3. ¿Cuántos períodos de condiciones óptimas de presión y temperatura habrá?

- Para poder utilizar el sistema como un servicio a las otras civilizaciones, los Vulcanos requieren tener una base de datos con las condiciones meteorológicas de todos los días y brindar una API REST de consulta sobre las condiciones de un día en particular.

> **Consideración:** Para lograr obtener coincidencias más fácilmente entre los puntos, se sugiere utilizar 1 solo decimal.

## Tecnologías usadas

- **Lenguaje:** Typescript (Con bun para mayor velocidad de ejecución).
- **Framework/Librerias:** Express (Para el desarrollo de la API REST), Biome (Para formateo y linting).
- **Base de datos:** sqlite.

## Instalación

Para instalar las dependencias y correr el proyecto, asegúrate de tener [Bun](https://bun.sh/) instalado.

```bash
# Instalar dependencias
bun install

# Iniciar en modo desarrollo
bun dev

# Iniciar servidor normal
bun start

# Formatear y revisar lints (Biome)
bun run check
```

## Cómo usar

1. **Iniciar el Servidor**:
   Asegúrate de haber instalado las dependencias y corre el comando `bun run start`. El servidor escuchará en el puerto `3000`.

2. **Consultar el Clima**:
   Realiza una petición `GET` al endpoint `/weathers` pasando el parámetro `day` (día) que deseas consultar.

   #### Ejemplo de Petición
   ```bash
   curl "http://localhost:3000/weathers?day=566"
   ```

   #### Ejemplo de Respuesta
   ```json
   {
     "day": 566,
     "weather": "RAIN"
   }
   ```
   *Posibles climas: "DROUGHT", "RAIN","OPTIMAL", "NORMAL"*


## Teoría y Solución

Para hallar la solución de este ejercicio primero hay que identificar el tipo de problema, en este caso estamos ante un problema de **Movimiento Circular Uniforme (MCU)**. En el enunciado se proporciona las velocidades angulares de los planetas expresados en grados por día y se nos indica la dirección en la que se mueven, y también se nos da el radio de los planetas en kilómetros.

### Conversión de Coordenadas
Para facilitar los cálculos vectoriales (producto cruz, determinantes), convertimos internamente las coordenadas polares (r, theta) a cartesianas (x, y).
La posición de un planeta en el día t viene dada por:

x = r * cos(w * t)
y = r * sin(w * t) 

Donde:
*   r: Distancia al sol (radio).
*   w: Velocidad angular (grados/día convertidos a radianes).
*   t: Día actual de la simulación.

### 1. Comprobar si están alineados
Para saber si los planetas están alineados entre sí, aplicamos el determinante de la matriz de coordenadas de los planetas, esto nos da como resultado el doble del área del triángulo formado por los planetas. Si el resultado es cero entonces los planetas están alineados, esto es bastante lógico, la única forma de que un triángulo no posea área es que sus vértices sean colineales.

- **Comprobar si están alineados con respecto al sol:**
Para saber si están o no alineados con respecto al sol, solo debemos calcular el pseudo-producto cruz de de cualquier pareja de los planetas alrededor del sol. Esto funciona ya que al tratar los planeta como vectores, al calcular el producto cruz obtenemos el área sombreada entre los dos vectores y el centro de coordenadas, esta figura es un paralelogramo. Si su resultado es cero entonces los planetas están alineados con respecto al sol y si da un valor diferente de cero entonces quiere decir que es una recta que pasa por al lado del sol.

### 2. Comprobar si el sol está adentro del triángulo
Si llegamos a esta parte quiere decir que la primera comprobación fue falsa y estamos ante un triángulo, pero necesitamos saber si el sol está adentro del triángulo o afuera. Hay varias formas de hacer esto, pero siguiendo la idea de usar los vectores, podemos saber si hay un punto dentro del triángulo verificando el signo del producto cruz de las distintas combinaciones de vectores que forman el triángulo. Si todos los resultados tienen el mismo signo entonces el punto está dentro del triángulo, si hay resultados con signos diferentes entonces el punto está afuera del triángulo. A esto se le conoce como el test de orientación.

### 3. Calcular el perímetro del triángulo (Pico de Lluvia)
Cuando determinamos que hay **Lluvia** (el Sol está dentro del triángulo), calculamos el perímetro sumando las distancias euclidianas entre los vértices (planetas).

El enunciado indica que "el pico de intensidad ocurre cuando el perímetro es máximo".
Por lo tanto, en nuestra simulación, almacenamos el día y el valor del perímetro cada vez que encontramos un nuevo máximo durante un período de lluvia. Algorítmicamente:
1. Calculamos la distancia entre Planeta A-B, B-C y C-A usando la fórmula de distancia entre dos puntos.
2. Sumamos estas distancias para obtener el perímetro.
3. Si el perímetro actual es mayor que el máximo histórico registrado, actualizamos el registro del "Día de Máxima Intensidad".


## Estructura del proyecto

El proyecto sigue una arquitectura en capas un poco simplificada

```text
.
├── src/
│   ├── constants/
│   │   └── weather.ts
│   ├── controllers.ts
│   ├── domain/
│   │   ├── Planet.ts
│   │   └── SolarSystem.ts
│   ├── infrastructure/
│   │   └── db.ts
│   ├── services/ 
│   │   ├── simulation.ts
│   │   └── weather.service.ts
│   ├── types/
│   │   └── math.ts
│   ├── utils/
│   │   └── math.ts
│   └── index.ts
├── biome.json
├── package.json
├── tsconfig.json
└── README.md
```
