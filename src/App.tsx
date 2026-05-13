import {FormEvent, useState} from 'react';

type GeoResult = {
  query: string;
  country: string;
  countryCode: string;
  regionName: string;
  city: string;
  zip: string;
  lat: number;
  lon: number;
  timezone: string;
  isp: string;
  org: string;
  as: string;
};

const emptyValue = 'Not available';

export default function App() {
  const [ip, setIp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<GeoResult | null>(null);

  async function lookup(target: string) {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/locate?ip=${encodeURIComponent(target || 'auto')}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Lookup failed.');
      }

      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(ip.trim());
  }

  return (
    <main className="shell">
      <section className="panel">
        <p className="eyebrow">IP GEOLOCATION TOOL</p>
        <h1>Track an IP address in seconds.</h1>
        <p className="intro">
          Look up geolocation, network provider, timezone, and map coordinates from a single
          search.
        </p>

        <form className="search" onSubmit={handleSubmit}>
          <input
            aria-label="IP address"
            autoComplete="off"
            className="searchInput"
            onChange={(event) => setIp(event.target.value)}
            placeholder="Enter IPv4 or IPv6 address"
            value={ip}
          />
          <button className="primaryButton" disabled={loading} type="submit">
            {loading ? 'Looking up...' : 'Locate IP'}
          </button>
          <button
            className="secondaryButton"
            disabled={loading}
            onClick={() => void lookup('auto')}
            type="button"
          >
            Use my IP
          </button>
        </form>

        {error ? <p className="errorBox">{error}</p> : null}

        <section className="results">
          <article className="heroCard">
            <span className="cardLabel">Current Result</span>
            <strong>{result?.query || 'No IP searched yet'}</strong>
            <p>{result ? `${result.city}, ${result.country}` : 'Run a lookup to see live data.'}</p>
          </article>

          <div className="grid">
            <InfoCard label="Country" value={result?.country} />
            <InfoCard label="Region" value={result?.regionName} />
            <InfoCard label="City" value={result?.city} />
            <InfoCard label="Postal Code" value={result?.zip} />
            <InfoCard label="Timezone" value={result?.timezone} />
            <InfoCard label="ISP" value={result?.isp} />
            <InfoCard label="Organization" value={result?.org} />
            <InfoCard label="ASN" value={result?.as} />
            <InfoCard
              label="Coordinates"
              value={
                result ? `${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}` : undefined
              }
            />
            <InfoCard label="Country Code" value={result?.countryCode} />
          </div>
        </section>
      </section>
    </main>
  );
}

function InfoCard({label, value}: {label: string; value?: string}) {
  return (
    <article className="infoCard">
      <span className="cardLabel">{label}</span>
      <strong>{value || emptyValue}</strong>
    </article>
  );
}
