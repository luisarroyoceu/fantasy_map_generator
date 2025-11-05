# Fantasy Map Generator

A web-based fantasy map generator that creates procedural maps using Voronoi diagrams and Perlin noise.

## Features

- **Voronoi Diagrams**: Creates natural-looking regions and territories
- **Perlin Noise**: Generates realistic elevation patterns for terrain
- **Real-time Generation**: Instantly create new maps with different parameters
- **Interactive Controls**: Adjust the number of regions, noise scale, and seed values

## How It Works

1. **Perlin Noise**: The application uses multi-octave Perlin noise to generate smooth, natural-looking elevation values
2. **Voronoi Diagrams**: Points are distributed across the map and a Voronoi diagram is created using d3-delaunay
3. **Terrain Coloring**: Each Voronoi cell is colored based on its elevation value:
   - Deep blue: Deep ocean (lowest elevations)
   - Light blue: Shallow water
   - Yellow: Beaches and coastlines
   - Green: Lowlands and grasslands
   - Dark green: Highlands and forests
   - Brown: Mountains
   - White: Snow-capped peaks (highest elevations)

## Usage

Simply open `index.html` in a web browser. No build process or server required!

### Controls

- **Generate New Map**: Creates a new random map
- **Points Slider**: Adjusts the number of Voronoi regions (50-500)
- **Noise Scale**: Controls the frequency of terrain features (0.01-0.1)
- **Seed**: Set a specific seed for reproducible maps

## Technical Details

- Pure JavaScript implementation (ES6+)
- Uses HTML5 Canvas for rendering
- d3-delaunay library for Voronoi diagram generation
- Custom Perlin noise implementation with octave support
- No build tools or dependencies required beyond the browser

## Future Enhancements

This is the foundation for a more complex fantasy map generator. Future features could include:
- Rivers and water bodies
- Biomes and climate zones
- Cities and settlements
- Political boundaries
- Legends and labels
- Export to image files

## Browser Compatibility

Works in all modern browsers that support HTML5 Canvas and ES6 JavaScript.
