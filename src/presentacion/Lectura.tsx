import { Fragment, memo, useMemo } from 'react';
import { dividir } from './bionica';
import { usePreferencias } from './preferencias';

export const Lectura = memo(function Lectura({ children }: { children?: string | null }) {
  const activa = usePreferencias().preferencias.lecturaBionica;
  const partes = useMemo(() => activa && children ? dividir(children) : null, [activa, children]);
  if (!partes) return <>{children}</>;
  return <span className="lectura"><span className="lectura-original">{children}</span>
    <span aria-hidden="true">{partes.map(({ inicio, resto }, i) => <Fragment key={i}>
      {inicio && <span className="lectura-inicio">{inicio}</span>}{resto}
    </Fragment>)}</span>
  </span>;
});
