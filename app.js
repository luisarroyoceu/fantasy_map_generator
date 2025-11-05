/**
 * Fantasy Map Generator - Main Application
 */

class MapGenerator {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.perlin = null;
        this.voronoi = null;
        this.points = [];
        this.elevations = [];
    }

    // Generate random points using Perlin noise for distribution
    generatePoints(numPoints, noiseScale, seed) {
        this.perlin = new PerlinNoise(seed);
        this.points = [];
        this.elevations = [];

        // Generate points with some Perlin noise influence for natural distribution
        for (let i = 0; i < numPoints; i++) {
            let x, y;

            // Add some randomness to point distribution
            const angle = (i / numPoints) * Math.PI * 2;
            const radius = Math.sqrt(Math.random());

            x = this.width * 0.5 + Math.cos(angle) * radius * this.width * 0.4 +
                (Math.random() - 0.5) * this.width * 0.3;
            y = this.height * 0.5 + Math.sin(angle) * radius * this.height * 0.4 +
                (Math.random() - 0.5) * this.height * 0.3;

            // Keep points within bounds
            x = Math.max(0, Math.min(this.width, x));
            y = Math.max(0, Math.min(this.height, y));

            this.points.push([x, y]);

            // Calculate elevation using Perlin noise with multiple octaves
            const elevation = this.perlin.octaveNoise(
                x * noiseScale,
                y * noiseScale,
                4,
                0.5
            );

            // Normalize elevation to 0-1 range
            const normalizedElevation = (elevation + 1) / 2;
            this.elevations.push(normalizedElevation);
        }

        // Create Voronoi diagram using d3-delaunay
        const delaunay = d3.Delaunay.from(this.points);
        this.voronoi = delaunay.voronoi([0, 0, this.width, this.height]);
    }

    // Get color based on elevation
    getColorForElevation(elevation) {
        // Define color gradient based on elevation
        // Deep water -> shallow water -> beach -> lowland -> highland -> mountain -> snow

        if (elevation < 0.3) {
            // Deep ocean
            const t = elevation / 0.3;
            return this.interpolateColor(
                [25, 40, 90],    // Deep blue
                [40, 80, 150],   // Ocean blue
                t
            );
        } else if (elevation < 0.38) {
            // Shallow water
            const t = (elevation - 0.3) / 0.08;
            return this.interpolateColor(
                [40, 80, 150],   // Ocean blue
                [60, 120, 200],  // Shallow blue
                t
            );
        } else if (elevation < 0.42) {
            // Beach/Coast
            const t = (elevation - 0.38) / 0.04;
            return this.interpolateColor(
                [60, 120, 200],  // Shallow blue
                [240, 220, 130], // Sand
                t
            );
        } else if (elevation < 0.55) {
            // Lowlands/Plains
            const t = (elevation - 0.42) / 0.13;
            return this.interpolateColor(
                [240, 220, 130], // Sand
                [90, 160, 70],   // Grass green
                t
            );
        } else if (elevation < 0.7) {
            // Highlands
            const t = (elevation - 0.55) / 0.15;
            return this.interpolateColor(
                [90, 160, 70],   // Grass green
                [120, 140, 80],  // Forest green
                t
            );
        } else if (elevation < 0.85) {
            // Mountains
            const t = (elevation - 0.7) / 0.15;
            return this.interpolateColor(
                [120, 140, 80],  // Forest green
                [150, 120, 90],  // Mountain brown
                t
            );
        } else {
            // High mountains/Snow
            const t = (elevation - 0.85) / 0.15;
            return this.interpolateColor(
                [150, 120, 90],  // Mountain brown
                [250, 250, 250], // Snow white
                t
            );
        }
    }

    // Interpolate between two RGB colors
    interpolateColor(color1, color2, t) {
        const r = Math.round(color1[0] + (color2[0] - color1[0]) * t);
        const g = Math.round(color1[1] + (color2[1] - color1[1]) * t);
        const b = Math.round(color1[2] + (color2[2] - color1[2]) * t);
        return `rgb(${r}, ${g}, ${b})`;
    }

    // Render the Voronoi diagram
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw Voronoi cells
        for (let i = 0; i < this.points.length; i++) {
            const cell = this.voronoi.cellPolygon(i);
            if (!cell) continue;

            const elevation = this.elevations[i];
            const color = this.getColorForElevation(elevation);

            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.moveTo(cell[0][0], cell[0][1]);
            for (let j = 1; j < cell.length; j++) {
                this.ctx.lineTo(cell[j][0], cell[j][1]);
            }
            this.ctx.closePath();
            this.ctx.fill();
        }

        // Draw cell borders for better visibility
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.points.length; i++) {
            const cell = this.voronoi.cellPolygon(i);
            if (!cell) continue;

            this.ctx.beginPath();
            this.ctx.moveTo(cell[0][0], cell[0][1]);
            for (let j = 1; j < cell.length; j++) {
                this.ctx.lineTo(cell[j][0], cell[j][1]);
            }
            this.ctx.closePath();
            this.ctx.stroke();
        }
    }

    // Generate and render the map
    generate(numPoints, noiseScale, seed) {
        this.generatePoints(numPoints, noiseScale, seed);
        this.render();
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('mapCanvas');
    const generator = new MapGenerator(canvas);

    const generateBtn = document.getElementById('generateBtn');
    const pointsSlider = document.getElementById('pointsSlider');
    const pointsValue = document.getElementById('pointsValue');
    const scaleSlider = document.getElementById('scaleSlider');
    const scaleValue = document.getElementById('scaleValue');
    const seedInput = document.getElementById('seedInput');

    // Update slider value displays
    pointsSlider.addEventListener('input', (e) => {
        pointsValue.textContent = e.target.value;
    });

    scaleSlider.addEventListener('input', (e) => {
        scaleValue.textContent = parseFloat(e.target.value).toFixed(2);
    });

    // Generate map on button click
    generateBtn.addEventListener('click', () => {
        const numPoints = parseInt(pointsSlider.value);
        const noiseScale = parseFloat(scaleSlider.value);
        const seed = parseInt(seedInput.value);

        generator.generate(numPoints, noiseScale, seed);
    });

    // Generate initial map
    generator.generate(
        parseInt(pointsSlider.value),
        parseFloat(scaleSlider.value),
        parseInt(seedInput.value)
    );
});
