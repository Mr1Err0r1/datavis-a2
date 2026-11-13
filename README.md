# DataVis Assignment 2 – Interactive Scatterplot

**Author:** Alexander (GitHub: [Mr1Err0r1](https://github.com/Mr1Err0r1)) – individual work, no group.
**Course:** Data Visualization, TU Dresden (Assignment 2 – Multivariate Visualizations)
**Live demo:** https://mr1err0r1.github.io/datavis-a2/ (GitHub Pages, branch `main`, folder `/ (root)`)

## What it shows

An interactive scatterplot of the cars data set (`cars.csv`, 387 models) that encodes four attributes at once:

| Visual variable | Attribute | Type |
|---|---|---|
| Position x | Horsepower | quantitative |
| Position y | City miles per gallon | quantitative |
| Colour (hue) | Type (Sedan, SUV, Sports Car, Wagon, Minivan) | nominal |
| Size (area) | Retail price | quantitative |

Axis labels and legends (colour and size) are included.

## Interaction

- **Click a dot** to select it. The dot gets a dark outline and a detail panel shows the car's name, type and six attributes (retail price, engine size, cylinders, horsepower, city MPG, highway MPG).
- **Bonus – starplot:** the same six attributes are drawn as a starplot. Every axis runs from the lowest (centre) to the highest value in the data set; the dashed shape is the average car.
- **Click a legend entry** to hide or show a car type. Click the background to deselect.
- Hover a dot for a tooltip.

## Data quality

`cars.csv` contains errors. The page treats implausible values as missing instead of plotting them:

| Car | Problem |
|---|---|
| Audi A4 3.0 4dr | 0 cylinders |
| Audi A4 3.0 Quattro 4dr auto | engine size 0 l |
| Hyundai Santa Fe GLS | highway MPG -1100 |
| Infiniti FX45 | city MPG 1000 |
| Mercedes-Benz C320 4dr | 9 cylinders |

Further suspicious values exist in columns that are not used (Audi A6 3.0 Quattro 4dr: width 2; Buick Park Avenue 4dr: wheel base 0). Rows with invalid values stay in the data; only the affected value is ignored. In the detail panel such a value is shown as "invalid in csv". The Infiniti FX45 is not drawn because its y value (city MPG) is invalid.

## Local development

Pre-requisite: [Node.js](https://nodejs.org/en). Install `serve` using:
> npm install serve --global

And start the application using
> serve -p 8000

You should then be able to see your website at [http://localhost:8000](http://localhost:8000).
(`python3 -m http.server 8000` works as well. Opening `index.html` directly does not, because the browser blocks loading `cars.csv`.)

## Sources

- [D3.js v5](https://d3js.org) (bundled as `d3.v5.min.js`) and its documentation for scales, axes and `d3.lineRadial`.
- Margin and axis conventions follow the Observable example [Scatterplot](https://observablehq.com/@d3/scatterplot).
- Colour palette: Okabe & Ito colour-blind friendly palette.
- Data set: `cars.csv` from the course repository.

## AI tools

Claude (Anthropic) was used to write the first version of the code, to find the errors in `cars.csv` and to draft the scatterplot-matrix sketch, README and answer text.

Experience: TODO – add your own impressions here (what worked well, what you had to correct or check yourself).
