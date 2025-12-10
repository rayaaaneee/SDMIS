import type { JSX, ReactNode } from "react";

export type Children = JSX.Element | JSX.Element[] | ReactNode | ReactNode[];

export interface ChildrenProps {
    children: Children;
}

export interface OptionalChildrenProps {
    children?: Children;
}