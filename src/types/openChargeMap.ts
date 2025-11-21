export interface AddressInfo {
  ID: number;
  Title: string;
  AddressLine1: string;
  Town: string;
  StateOrProvince: string;
  Postcode: string;
  CountryID: number;
  Latitude: number;
  Longitude: number;
  ContactTelephone1?: string;
  AccessComments?: string;
}

export interface Connection {
  ID: number;
  ConnectionTypeID: number;
  ConnectionType: {
    FormalName: string;
    Title: string;
  };
  StatusTypeID?: number;
  StatusType?: {
    Title: string;
  };
  LevelID?: number;
  Level?: {
    Title: string;
    Comments: string;
  };
  PowerKW?: number;
  CurrentTypeID?: number;
  Quantity?: number;
}

export interface OperatorInfo {
  ID: number;
  Title: string;
  WebsiteURL?: string;
}

export interface UsageCost {
  ID: number;
  Title: string;
}

export interface POI {
  ID: number;
  UUID: string;
  OperatorID?: number;
  OperatorInfo?: OperatorInfo;
  UsageTypeID?: number;
  UsageCost?: string;
  AddressInfo: AddressInfo;
  Connections: Connection[];
  NumberOfPoints?: number;
  StatusTypeID?: number;
  DateLastStatusUpdate?: string;
}
