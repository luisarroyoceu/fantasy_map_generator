/**
 * Perlin Noise Generator
 * Based on Ken Perlin's improved noise algorithm
 */
class PerlinNoise {
    constructor(seed = 0) {
        this.seed = seed;
        this.permutation = this.generatePermutation(seed);
    }

    // Generate a seeded permutation table
    generatePermutation(seed) {
        const p = [];
        for (let i = 0; i < 256; i++) {
            p[i] = i;
        }

        // Shuffle using seeded random
        let random = this.seededRandom(seed);
        for (let i = 255; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [p[i], p[j]] = [p[j], p[i]];
        }

        // Duplicate the permutation table
        const perm = new Array(512);
        for (let i = 0; i < 512; i++) {
            perm[i] = p[i & 255];
        }

        return perm;
    }

    // Simple seeded random number generator
    seededRandom(seed) {
        return function() {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    // Fade function for smooth interpolation
    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    // Linear interpolation
    lerp(t, a, b) {
        return a + t * (b - a);
    }

    // Calculate gradient
    grad(hash, x, y) {
        const h = hash & 3;
        const u = h < 2 ? x : y;
        const v = h < 2 ? y : x;
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    // Get noise value at coordinates (x, y)
    noise(x, y) {
        // Find unit square containing point
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;

        // Find relative x, y in square
        x -= Math.floor(x);
        y -= Math.floor(y);

        // Compute fade curves
        const u = this.fade(x);
        const v = this.fade(y);

        // Hash coordinates of square corners
        const a = this.permutation[X] + Y;
        const aa = this.permutation[a];
        const ab = this.permutation[a + 1];
        const b = this.permutation[X + 1] + Y;
        const ba = this.permutation[b];
        const bb = this.permutation[b + 1];

        // Blend results from 4 corners
        const gradAA = this.grad(this.permutation[aa], x, y);
        const gradBA = this.grad(this.permutation[ba], x - 1, y);
        const gradAB = this.grad(this.permutation[ab], x, y - 1);
        const gradBB = this.grad(this.permutation[bb], x - 1, y - 1);

        const lerpX1 = this.lerp(u, gradAA, gradBA);
        const lerpX2 = this.lerp(u, gradAB, gradBB);

        return this.lerp(v, lerpX1, lerpX2);
    }

    // Get octave noise (multiple frequencies combined)
    octaveNoise(x, y, octaves = 4, persistence = 0.5) {
        let total = 0;
        let frequency = 1;
        let amplitude = 1;
        let maxValue = 0;

        for (let i = 0; i < octaves; i++) {
            total += this.noise(x * frequency, y * frequency) * amplitude;
            maxValue += amplitude;
            amplitude *= persistence;
            frequency *= 2;
        }

        return total / maxValue;
    }
}
