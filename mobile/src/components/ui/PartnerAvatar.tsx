import React from 'react';
import { Avatar } from './Avatar';

interface Props {
  name?: string;
  uri?: string | null;
  size?: number;
  isOnline?: boolean;
}

/** Avatar for places that only know a yes/no online state. */
export const PartnerAvatar: React.FC<Props> = ({ isOnline, ...rest }) => (
  <Avatar {...rest} connection={isOnline === undefined ? undefined : isOnline ? 'online' : 'offline'} />
);
