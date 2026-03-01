export interface TableHeader {
    name: string;
    field: string;
    sortable?: boolean;
    width: string;
    type?: 'text' | 'badge' | 'button' | 'img';
    badgeMap?: {
      [key: string]: {
        text: string;
        class: string;
      };
    };
    actions?: {
        label: string;
        icon: string;
        class: string;
        delete?: boolean;
        routerLink?: string; // uses string template like '/user/history-client/:id'
        clickFunction?: string; // name of the function to call with item.id
        condition?: string; // optional, like 'item.banned' to conditionally render
      }[];
  }
  