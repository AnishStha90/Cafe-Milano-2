import { forwardRef } from 'react';
import { getBeanGeometry } from './geometries';
import { getBeanMaterial } from './materials';

const CoffeeBean = forwardRef(function CoffeeBean({ detail = 'high', variant = 'roast', ...props }, ref) {
  return <mesh ref={ref} geometry={getBeanGeometry(detail)} material={getBeanMaterial(variant)} castShadow {...props} />;
});

export default CoffeeBean;
