import L from 'leaflet';

// Retrieve keys from LocalStorage or Vite Environment Variables
export function getMapKeys() {
  const tiandituToken =
    localStorage.getItem('tianditu_token') ||
    import.meta.env.VITE_TIANDITU_KEY ||
    '';

  const amapKey =
    localStorage.getItem('amap_key') ||
    import.meta.env.VITE_AMAP_KEY ||
    '';

  return { tiandituToken, amapKey };
}

export function saveMapKeys({ tiandituToken, amapKey }) {
  if (tiandituToken !== undefined) {
    localStorage.setItem('tianditu_token', tiandituToken.trim());
  }
  if (amapKey !== undefined) {
    localStorage.setItem('amap_key', amapKey.trim());
  }
}

/**
 * Build Leaflet tile layers based on user tokens and services
 * Default: 高德路网 (AutoNavi Road)
 */
export function createMapLayers(keys = {}) {
  const tiandituKey = keys.tiandituToken || getMapKeys().tiandituToken;

  // 1. 高德标准路网 (AutoNavi Vector Road Map) - 国内秒开、清晰稳定、免Key直接可用
  const amapRoad = L.tileLayer(
    'https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=7',
    {
      maxZoom: 18,
      subdomains: '1234',
      attribution: '&copy; 高德地图 AutoNavi'
    }
  );

  // 1b. 高德深色暗黑路网 (AutoNavi Dark Mode Vector Map - 国内秒开、全中文注记、零坐标偏移)
  const amapDark = L.tileLayer(
    'https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=7',
    {
      maxZoom: 18,
      subdomains: '1234',
      className: 'amap-dark-tile-layer',
      attribution: '&copy; 高德地图 AutoNavi 暗黑版'
    }
  );

  // 2. 高德高清晰卫星影像 + 道路注记 (AutoNavi Satellite + Road Overlay)
  const amapSatBase = L.tileLayer(
    'https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=6',
    {
      maxZoom: 18,
      subdomains: '1234'
    }
  );
  const amapSatRoads = L.tileLayer(
    'https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=8',
    {
      maxZoom: 18,
      subdomains: '1234',
      attribution: '&copy; 高德地图 AutoNavi 卫星'
    }
  );
  const amapSatellite = L.layerGroup([amapSatBase, amapSatRoads]);

  // 3. 国家天地图矢量底图 + 中文注记 (Tianditu Vector + Annotations)
  let tiandituVector;
  if (tiandituKey) {
    const tdtVec = L.tileLayer(
      `https://t{s}.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${tiandituKey}`,
      {
        maxZoom: 18,
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7']
      }
    );
    const tdtCva = L.tileLayer(
      `https://t{s}.tianditu.gov.cn/cva_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cva&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${tiandituKey}`,
      {
        maxZoom: 18,
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '&copy; 国家地理信息公共服务平台 天地图'
      }
    );
    tiandituVector = L.layerGroup([tdtVec, tdtCva]);
  }

  // 4. 国家天地图对地遥感卫星影像 + 中文注记 (Tianditu Satellite + Annotations)
  let tiandituSatellite;
  if (tiandituKey) {
    const tdtImg = L.tileLayer(
      `https://t{s}.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${tiandituKey}`,
      {
        maxZoom: 18,
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7']
      }
    );
    const tdtCia = L.tileLayer(
      `https://t{s}.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${tiandituKey}`,
      {
        maxZoom: 18,
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '&copy; 国家地理信息公共服务平台 天地图'
      }
    );
    tiandituSatellite = L.layerGroup([tdtImg, tdtCia]);
  }

  return {
    amap_road: amapRoad,
    dark: amapDark,
    satellite: amapSatellite,
    amap_satellite: amapSatellite,
    tianditu_vector: tiandituVector || amapRoad,
    tianditu_satellite: tiandituSatellite || amapSatellite,
  };
}
