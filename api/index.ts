import axios from 'axios';

type RequestLike = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
  socket?: {
    remoteAddress?: string;
  };
};

type ResponseLike = {
  status: (code: number) => ResponseLike;
  json: (payload: unknown) => void;
};

function readClientIp(req: RequestLike) {
  const forwarded = req.headers['x-forwarded-for'];
  const headerIp = typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : '';
  const socketIp = req.socket?.remoteAddress?.trim() || '';
  return headerIp || socketIp;
}

export default async function handler(req: RequestLike, res: ResponseLike) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({error: 'Method not allowed.'});
  }

  try {
    const ipParam = req.query?.ip;
    const requestedIp = Array.isArray(ipParam) ? ipParam[0] : ipParam;
    const detectedIp = readClientIp(req);
    const queryIp = !requestedIp || requestedIp === 'auto' ? detectedIp : requestedIp;
    const finalIp = queryIp === '::1' || queryIp === '127.0.0.1' ? '' : queryIp || '';

    const response = await axios.get(
      `http://ip-api.com/json/${finalIp}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`,
    );

    if (response.data.status === 'fail') {
      return res.status(400).json({error: response.data.message || 'Invalid IP address provided.'});
    }

    return res.status(200).json(response.data);
  } catch (error) {
    console.error('Geolocation API Error:', error);
    return res
      .status(500)
      .json({error: 'Internal server error occurred while fetching geolocation data.'});
  }
}
