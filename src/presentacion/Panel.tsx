import { useTranslation } from 'react-i18next';
import { cambiar, inicial, reintentar, tamanosTexto, usePreferencias, type Preferencias } from './preferencias';
import { Lectura } from './Lectura';

function Interruptor({ campo }: { campo: 'altoContraste' | 'modoConcentracion' | 'lecturaBionica' }) {
  const { t } = useTranslation();
  const { preferencias } = usePreferencias();
  return <div className="opcion-lectura">
    <label>
      {t('perfil.' + campo)}
      <input type="checkbox" role="switch" aria-describedby={campo + '-ayuda'}
        checked={preferencias[campo]} onChange={e => void cambiar({ [campo]: e.target.checked })} />
    </label>
    <p id={campo + '-ayuda'}><Lectura>{t('perfil.' + campo + 'Ayuda')}</Lectura></p>
  </div>;
}

export function Panel() {
  const { t } = useTranslation();
  const porcentaje = new Intl.NumberFormat(document.documentElement.lang, { style: 'percent' });
  const { preferencias: p, error, cargando } = usePreferencias();
  return <section className="presentacion" aria-labelledby="titulo-presentacion">
    <h2 id="titulo-presentacion">{t('perfil.titulo')}</h2>
    <fieldset disabled={cargando}>
      <legend>{t('perfil.apariencia')}</legend>
      <div className="temas">
        {(['CLARO','OSCURO','SISTEMA'] as const).map(tema =>
          <label key={tema}>
            <input type="radio" name="tema" checked={p.tema === tema} onChange={() => void cambiar({ tema })} />
            {t('perfil.' + tema)}
          </label>)}
      </div>
      <Interruptor campo="altoContraste" />
    </fieldset>
    <fieldset disabled={cargando}>
      <legend>{t('perfil.idioma')}</legend>
      <select aria-label={t('perfil.idioma')} value={p.idioma ?? ''}
        onChange={e => void cambiar({ idioma: (e.target.value || null) as Preferencias['idioma'] })}>
        <option value="">{t('perfil.automatico')}</option>
        <option value="ES" lang="es">Español</option>
        <option value="CA" lang="ca">Català</option>
        <option value="EN" lang="en">English</option>
      </select>
    </fieldset>
    <fieldset disabled={cargando}>
      <legend>{t('perfil.accesibilidad')}</legend>
      <Interruptor campo="modoConcentracion" />
      <Interruptor campo="lecturaBionica" />
      <div className="ejemplo">
        <h3>{t('perfil.vista')}</h3>
        <Lectura>{t('perfil.ejemplo')}</Lectura>
      </div>
      <label htmlFor="tamano-texto">{t('perfil.tamano')}</label>
      <select id="tamano-texto" value={p.tamanoTexto}
        onChange={e => void cambiar({ tamanoTexto: e.target.value as Preferencias['tamanoTexto'] })}>
        {Object.entries(tamanosTexto).map(([tamano, escala]) =>
          <option value={tamano} key={tamano}>{t('perfil.' + tamano)} ({porcentaje.format(escala)})</option>)}
      </select>
    </fieldset>
    {error && <p role="alert">{t('perfil.error')} <button type="button" onClick={reintentar}>{t('perfil.reintento')}</button></p>}
    <button type="button" disabled={cargando} onClick={() => void cambiar(inicial)}>{t('perfil.reset')}</button>
  </section>;
}
