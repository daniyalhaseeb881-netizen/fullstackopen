import { useState, useEffect } from 'react'
import axios from 'axios'

const getWeatherIcon = (code) => {
  if (code === 0) return 'https://openweathermap.org/img/wn/01d@2x.png'
  if (code <= 3) return 'https://openweathermap.org/img/wn/02d@2x.png'
  if (code <= 48) return 'https://openweathermap.org/img/wn/50d@2x.png'
  if (code <= 67) return 'https://openweathermap.org/img/wn/10d@2x.png'
  if (code <= 77) return 'https://openweathermap.org/img/wn/13d@2x.png'
  if (code <= 82) return 'https://openweathermap.org/img/wn/09d@2x.png'
  return 'https://openweathermap.org/img/wn/11d@2x.png'
}

const CountryDetail = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const capital = country.capital ? country.capital[0] : null
  const latlng = country.capitalInfo?.latlng

  useEffect(() => {
    setWeather(null)
    if (!latlng || latlng.length < 2) return

    const [lat, lon] = latlng
    axios
      .get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`
      )
      .then(response => {
        setWeather(response.data.current)
      })
  }, [country])

  const languages = Object.values(country.languages || {})

  return (
    <div>
      <h1>{country.name.common}</h1>
      <div>Capital {capital || 'N/A'}</div>
      <div>Area {country.area}</div>

      <h3>Languages</h3>
      <ul>
        {languages.map(lang => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `${country.name.common} flag`}
        width="160"
      />

      {capital && weather && (
        <div>
          <h2>Weather in {capital}</h2>
          <div>Temperature {weather.temperature_2m} Celsius</div>
          <img src={getWeatherIcon(weather.weather_code)} alt="Weather icon" />
          <div>Wind {weather.wind_speed_10m} m/s</div>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setSelectedCountry(null)
  }

  const filteredCountries = search
    ? countries.filter(country =>
        country.name.common.toLowerCase().includes(search.toLowerCase())
      )
    : []

  const renderContent = () => {
    if (!search) {
      return null
    }

    if (selectedCountry) {
      return <CountryDetail country={selectedCountry} />
    }

    if (filteredCountries.length > 10) {
      return <div>Too many matches, specify another filter</div>
    }

    if (filteredCountries.length > 1) {
      return (
        <div>
          {filteredCountries.map(country => (
            <div key={country.name.common}>
              {country.name.common}{' '}
              <button onClick={() => setSelectedCountry(country)}>Show</button>
            </div>
          ))}
        </div>
      )
    }

    if (filteredCountries.length === 1) {
      return <CountryDetail country={filteredCountries[0]} />
    }

    return <div>No matches found</div>
  }

  return (
    <div>
      <div>
        find countries <input value={search} onChange={handleSearchChange} />
      </div>
      {renderContent()}
    </div>
  )
}

export default App