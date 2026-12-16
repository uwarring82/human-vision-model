import { steadyPupil } from '../src/observer.mjs';
import { figure17, surfaceExample, finderExample } from './fields.mjs';

console.log('Synthetic uniform field, equilibrium (mm)', steadyPupil(figure17).diameterMm.toFixed(3));
console.log('Mock surface', surfaceExample());
console.log('Mock finder ', finderExample());
