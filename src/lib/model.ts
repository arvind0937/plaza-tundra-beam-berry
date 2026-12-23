export type MatchMode = "host" | "root" | "activity";
export type DomainSort = "az" | "count";
export type Scope = "window" | "all";
export type GroupColor =
  | "grey"
  | "blue"
  | "red"
  | "yellow"
  | "green"
  | "pink"
  | "purple"
  | "cyan";

export type Settings = {
  keepPinned: boolean;
  minGroup: number;
  match: MatchMode;
  domainSort: DomainSort;
  collapse: boolean;
  scope: Scope;
};

export type TabModel = {
  id: number;
  windowId: number;
  index: number;
  pinned: boolean;
  title: string;
  url: string;
  groupId: number;
  active?: boolean;
  favIconUrl?: string;
};

export type GroupModel = {
  id: number;
  windowId: number;
  title: string;
  color: GroupColor | string;
  collapsed: boolean;
};

export type WindowModel = {
  id: number;
  title: string;
};

export type Layout = {
  tabs: TabModel[];
  groups: GroupModel[];
};
