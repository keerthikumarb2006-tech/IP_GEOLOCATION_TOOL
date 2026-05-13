import {FormEvent, ReactNode, useEffect, useMemo, useState} from 'react';
import {Copy, Globe, Search} from 'lucide-react';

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

const defaultIp = '149.22.84.162';
const emptyValue = '--';

export default function App() {
  const [ip, setIp] = useState(defaultIp);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<GeoResult | null>(null);
  const [copyMessage, setCopyMessage] = useState('');

  useEffect(() => {
    void lookup(defaultIp);
  }, []);

  useEffect(() => {
    if (!copyMessage) {
      return;
    }

    const timeout = window.setTimeout(() => setCopyMessage(''), 1800);
    return () => window.clearTimeout(timeout);
  }, [copyMessage]);

  const googleMapsUrl = useMemo(() => {
    if (!result) {
      return '';
    }

    return `https://www.google.com/maps?q=${result.lat},${result.lon}`;
  }, [result]);

  const embedUrl = useMemo(() => {
    if (!result) {
      return '';
    }

    return `https://maps.google.com/maps?q=${result.lat},${result.lon}&z=10&output=embed`;
  }, [result]);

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
      setIp(data.query || target);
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

  async function handleCopy() {
    if (!result) {
      return;
    }

    const lines = [
      `IP: ${result.query}`,
      `Country: ${result.country} ${result.countryCode}`,
      `City: ${result.city}`,
      `Region: ${result.regionName}`,
      `PostalCode: ${result.zip}`,
      `Coordinates: ${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}`,
      `Timezone: ${result.timezone}`,
      `ISP: ${result.isp}`,
      `Organization: ${result.org}`,
      `ASN: ${result.as}`,
      `Google Maps: ${googleMapsUrl}`,
    ];

    await navigator.clipboard.writeText(lines.join('\n'));
    setCopyMessage('Copied');
  }

  return (
    <div className="appShell">
      <header className="topBar">
        <span>IP GEOLOCATION TOOL</span>
      </header>

      <main className="content">
        <section className="titleRow">
          <div className="titleIcon">
            <Globe size={30} strokeWidth={2.1} />
          </div>
          <h1>IP GEOLOCATION TOOL</h1>
        </section>

        <form className="searchPanel" onSubmit={handleSubmit}>
          <div className="searchField">
            <Search className="searchIcon" size={24} strokeWidth={2} />
            <input
              aria-label="IP address"
              autoComplete="off"
              className="searchInput"
              onChange={(event) => setIp(event.target.value)}
              placeholder="Enter IPv4 or IPv6 address"
              value={ip}
            />
          </div>
          <button
            className="ghostButton"
            disabled={loading}
            onClick={() => void lookup('auto')}
            type="button"
          >
            Auto-Detect
          </button>
          <button className="primaryButton" disabled={loading} type="submit">
            {loading ? 'Locating...' : 'Locate IP'}
          </button>
        </form>

        {error ? <p className="errorBox">{error}</p> : null}

        <section className="reportCard">
          <div className="reportHeader">
            <div>
              <p className="reportEyebrow">NETWORK REPORT</p>
              <h2>{result?.query || emptyValue}</h2>
            </div>

            <button className="copyButton" disabled={!result} onClick={() => void handleCopy()} type="button">
              <Copy size={20} strokeWidth={2} />
              {copyMessage || 'Copy Result'}
            </button>
          </div>

          <div className="divider" />

          <div className="reportGrid">
            <DataRow label="Country" value={result ? `${result.countryCode} ${result.country}` : undefined} />
            <DataRow label="City" value={result?.city} />
            <DataRow label="Region" value={result?.regionName} />
            <DataRow label="PostalCode" value={result?.zip} />
            <DataRow
              accent
              label="Coordinates"
              value={result ? `${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}` : undefined}
            />
            <DataRow label="Timezone" value={result?.timezone} />
            <DataRow label="ISP" value={result?.isp} />
            <DataRow label="Organization" value={result?.org} />
            <DataRow label="ASN" value={result?.as} />
            <DataRow
              accent
              label="Google Maps"
              value={
                result ? (
                  <a className="reportLink" href={googleMapsUrl} rel="noreferrer" target="_blank">
                    {googleMapsUrl}
                  </a>
                ) : undefined
              }
            />
          </div>
        </section>

        <section className="mapCard" aria-label="Map preview">
          {embedUrl ? (
            <div className="mapFrame">
              <iframe
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={embedUrl}
                title="Location map"
              />
              <div className="mapOverlay" />
            </div>
          ) : (
            <div className="mapPlaceholder">Map preview will appear after a successful lookup.</div>
          )}
        </section>

        <footer className="footerNote">POWERED BY GEOLOCATION API • NETWORK INTELLIGENCE V1.0</footer>
      </main>
    </div>
  );
}

function DataRow({
  accent = false,
  label,
  value,
}: {
  accent?: boolean;
  label: string;
  value?: ReactNode;
}) {
  return (
    <div className="dataRow">
      <span className="dataLabel">{label}:</span>
      <span className={accent ? 'dataValue accentValue' : 'dataValue'}>{value || emptyValue}</span>
    </div>
  );
}
