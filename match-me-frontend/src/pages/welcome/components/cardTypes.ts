import { type SvgIconComponent } from '@mui/icons-material';

export type CardType = {
    n: string;
    title: string;
    body: string;
};

export type HeroCardType = {
    icon?: SvgIconComponent;
    title: string;
    body: string;
    path: string;
};