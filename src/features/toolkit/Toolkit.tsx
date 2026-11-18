import { Suspense, lazy } from 'react';
import Absent from '../../components/Absent';
import SectionHeading from '../../components/SectionHeading';
import { personalInfo } from '../../data';
import { useTier } from '../../press/tier';
import { useScene3D } from '../../press/useScene3D';
import TypeCase2D from './TypeCase2D';

const TypeCase3D = lazy(() => import('../../three/TypeCase3D'));

/**
 * Toolkit: the skills as a list (the accessible record, always shown) beside a type case of blocks:
 * a 3D physics case to throw them around in on capable desktops, a draggable 2D case elsewhere,
 * a still case under reduced motion.
 */
export default function Toolkit() {
  const tier = useTier();
  const scene3d = useScene3D();

  return (
    <section id="toolkit" tabIndex={-1} aria-labelledby="toolkit-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading section="toolkit" />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div className="grid gap-8 sm:grid-cols-3 lg:grid-cols-1">
          {personalInfo.skills.map((group) => (
            <div key={group.domain} className="border-t border-lead pt-4">
              <h3 className="text-xl font-extrabold text-lead">{group.domain}</h3>
              <ul role="list" className="mt-3 grid gap-1 text-lg">
                {group.items.map((skill) => (
                  <li key={skill.name}>{skill.name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {scene3d ? (
          // If WebGL or the chunk fails, the 2D case takes its place rather than an empty slot.
          <Absent fallback={<TypeCase2D draggable />}>
            <div className="type-case-3d-slot" data-type-case-3d>
              <Suspense fallback={null}>
                <TypeCase3D />
              </Suspense>
            </div>
          </Absent>
        ) : (
          <TypeCase2D draggable={tier !== 'calm'} />
        )}
      </div>
    </section>
  );
}
