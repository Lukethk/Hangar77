import { useState } from 'react'
import './App.css'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeView, setActiveView] = useState('wb') // 'wb' | 'settings'
  const [unit, setUnit] = useState('lbs') // 'lbs' | 'kg'
  const KG_PER_LB = 0.45359237
  const formatWeight = (valueLbs) => {
    if (unit === 'kg') {
      const valueKg = Math.round(valueLbs * KG_PER_LB)
      return `${valueKg} kg`
    }
    return `${valueLbs} lbs`
  }
  const unitLabel = unit === 'kg' ? 'kg' : 'lbs'

  const aircraftModels = [
    { id: 'cessna-206h', label: 'Cessna 206H', emptyWeight: 2270, mtow: 3800 }
  ]
  const [selectedAircraft, setSelectedAircraft] = useState(aircraftModels[0])

  const handleSelectChange = (e) => {
    const found = aircraftModels.find(a => a.id === e.target.value)
    if (found) setSelectedAircraft(found)
  }

  // Combustible (gal) y cálculos
  // Combustible: guardar como texto para permitir campo vacío
  const [fuelGallonsInput, setFuelGallonsInput] = useState('')
  const FUEL_LBS_PER_GAL = 6
  const toNumber = (s) => {
    const n = parseFloat(String(s ?? '').replace(',', '.'))
    return Number.isFinite(n) && n >= 0 ? n : 0
  }
  const fuelGallons = toNumber(fuelGallonsInput)

  // Piloto + Equipaje (unificado, como texto para permitir vacío)
  const [crewBaggageWeightInput, setCrewBaggageWeightInput] = useState('')
  const toLbs = (val) => (unit === 'kg' ? val / KG_PER_LB : val)
  const crewBaggageWeightLbs = toLbs(toNumber(crewBaggageWeightInput))

  const usefulLoadLbs = selectedAircraft.mtow - selectedAircraft.emptyWeight
  const fuelWeightLbs = fuelGallons * FUEL_LBS_PER_GAL
  const payloadAfterFuelLbs = Math.max(0, usefulLoadLbs - fuelWeightLbs)
  const payloadAfterCrewBaggageLbs = Math.max(0, payloadAfterFuelLbs - crewBaggageWeightLbs)
  const overweightFuelOnly = usefulLoadLbs - fuelWeightLbs < 0
  const overweightTotal = usefulLoadLbs - fuelWeightLbs - crewBaggageWeightLbs < 0

  const _handleFuelChange = (e) => {
    const num = Number(e.target.value)
    setFuelGallonsInput(Number.isFinite(num) && num >= 0 ? num : 0)
  }

  return (
    <div className={`app ${menuOpen ? 'menu-open' : ''}`}>
      <header className="header">
        <button
          className="hamburger"
          aria-label="Abrir menú"
          aria-controls="sidebar"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <IconHamburger />
        </button>
        <div className="brand">
          <IconPlane />
          <span className="brand-title">Hangar77</span>
        </div>
      </header>

      {/* Backdrop clicable para cerrar el overlay del sidebar */}
      <div
        className={`backdrop ${menuOpen ? 'visible' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />

      <aside id="sidebar" className="sidebar" aria-label="Barra lateral">
        <nav className="nav" role="navigation">
          <a
            className={`nav-item ${activeView === 'wb' ? 'active' : ''}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveView('wb'); setMenuOpen(false); }}
          >
            <IconScale />
            <span>Peso y balance</span>
          </a>
          <a
            className={`nav-item ${activeView === 'settings' ? 'active' : ''}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveView('settings'); setMenuOpen(false); }}
          >
            <IconSettings />
            <span>Configuración</span>
          </a>
        </nav>
      </aside>

      <main className="main" role="main">
        <div className="main-inner">
          {activeView === 'wb' && (
            <section className="section">
              <h1 className="section-title">Peso y balance</h1>

              <form className="form" onSubmit={(e) => e.preventDefault()}>
                <div className="form-row">
                  <label htmlFor="aircraft-select" className="label">Modelo de avioneta</label>
                  <select
                    id="aircraft-select"
                    className="select"
                    value={selectedAircraft.id}
                    onChange={handleSelectChange}
                  >
                    {aircraftModels.map(model => (
                      <option key={model.id} value={model.id}>{model.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <label htmlFor="fuel-gal" className="label">Combustible (gal)</label>
                  <div className="input-group">
                    <div className="input-icon"><IconFuel /></div>
                    <input
                      id="fuel-gal"
                      className="input"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.1"
                      value={fuelGallonsInput}
                      onChange={(e) => setFuelGallonsInput(e.target.value)}
                      placeholder="0.0"
                      aria-describedby="fuel-help"
                    />
                  </div>
                  <small id="fuel-help" className="hint">Se multiplica por 6 lbs/gal para el peso de combustible.</small>
                </div>

                {/* Piloto + Equipaje (unificado) */}
                <div className="form-row">
                  <label htmlFor="crew-baggage" className="label">Piloto + Equipaje ({unitLabel})</label>
                  <div className="input-group">
                    <div className="input-icon"><IconCrewBaggage /></div>
                    <input
                      id="crew-baggage"
                      className="input"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.1"
                      value={crewBaggageWeightInput}
                      onChange={(e) => setCrewBaggageWeightInput(e.target.value)}
                      placeholder="0.0"
                    />
                  </div>
                </div>

                <div className="cards">
                  <div className="card-info">
                    <div className="card-title">Peso vacío</div>
                    <div className="card-value">{formatWeight(selectedAircraft.emptyWeight)}</div>
                  </div>
                  <div className="card-info">
                    <div className="card-title">MTOW</div>
                    <div className="card-value">{formatWeight(selectedAircraft.mtow)}</div>
                  </div>
                  <div className="card-info">
                    <div className="card-title">Peso útil (MTOW − vacío)</div>
                    <div className="card-value">{formatWeight(usefulLoadLbs)}</div>
                  </div>
                  <div className="card-info">
                    <div className="card-title">Peso combustible</div>
                    <div className="card-value">{formatWeight(fuelWeightLbs)}</div>
                  </div>
                  <div className="card-info">
                    <div className="card-title">Piloto + equipaje</div>
                    <div className="card-value">{formatWeight(crewBaggageWeightLbs)}</div>
                  </div>
                  <div className={`card-info ${overweightFuelOnly ? 'card-warning' : ''}`}>
                    <div className="card-title">Carga útil disponible tras combustible</div>
                    <div className="card-value">{formatWeight(payloadAfterFuelLbs)}</div>
                    {overweightFuelOnly && (
                      <div className="status-warning">Advertencia: combustible excede el peso útil disponible.</div>
                    )}
                  </div>
                  <div className={`card-info ${overweightTotal ? 'card-warning' : ''}`}>
                    <div className="card-title">Carga útil restante</div>
                    <div className="card-value">{formatWeight(payloadAfterCrewBaggageLbs)}</div>
                    {overweightTotal && (
                      <div className="status-warning">Advertencia: peso total excede el MTOW.</div>
                    )}
                  </div>
                </div>
              </form>
            </section>
          )}

          {activeView === 'settings' && (
            <section className="section">
              <h1 className="section-title">Configuración</h1>

              <form className="form" onSubmit={(e) => e.preventDefault()}>
                <div className="form-row">
                  <label className="label">Unidad de peso</label>
                  <div className="radio-group" role="radiogroup" aria-label="Unidad de peso">
                    <label className={`radio ${unit === 'lbs' ? 'radio-active' : ''}`}>
                      <input
                        type="radio"
                        name="unit"
                        value="lbs"
                        checked={unit === 'lbs'}
                        onChange={() => setUnit('lbs')}
                      />
                      <span>Libras (lbs)</span>
                    </label>
                    <label className={`radio ${unit === 'kg' ? 'radio-active' : ''}`}>
                      <input
                        type="radio"
                        name="unit"
                        value="kg"
                        checked={unit === 'kg'}
                        onChange={() => setUnit('kg')}
                      />
                      <span>Kilogramos (kg)</span>
                    </label>
                  </div>
                  <small className="hint">La conversión usa 1 lb = 0.45359237 kg.</small>
                </div>
              </form>
            </section>
          )}
        </div>
      </main>

      <div
        className={`backdrop ${menuOpen ? 'visible' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />
    </div>
  )
}

// Íconos inline (SVG)
function IconHamburger() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

function IconScale() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v3m0 0l6 2.5-6 2.5-6-2.5 6-2.5M6 20h12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IconPlane() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 16l20-8-9 9v5l-3-3-4 1 2-4-6-0z" fill="currentColor"/>
    </svg>
  )
}

function IconFuel() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h6a2 2 0 0 1 2 2v14H4V5a2 2 0 0 1 2-2zm12 4h2l1 1v8a2 2 0 1 1-4 0V9l-1-1V6a2 2 0 1 1 4 0v1z" fill="currentColor"/>
    </svg>
  )
}

function IconPilot() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="7" r="3" fill="currentColor" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

// Ícono combinado: persona + maleta
function IconCrewBaggage() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="8" cy="7" r="3" fill="currentColor" />
      <path d="M2 20c0-3 3-5 6-5s6 2 6 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <rect x="14" y="10" width="8" height="7" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
      <path d="M16 10V8a2 2 0 0 1 2-2h2" stroke="currentColor" strokeWidth="2" fill="none"/>
    </svg>
  )
}


function IconSettings() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm-9.5 4a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="none" stroke="currentColor" strokeWidth="2"/>
      <path d="M4 12h2m12 0h2M12 4v2m0 12v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

export default App
