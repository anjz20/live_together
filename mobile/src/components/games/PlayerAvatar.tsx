import React from 'react';
import { PartnerConnection } from '../../types/realtime';
import { Avatar } from '../ui/Avatar';

interface Props {
  name: string;
  uri?: string;
  size?: number;
  /** The partner's real connection. Left out for yourself. */
  connection?: PartnerConnection;
  tone?: 'rose' | 'violet';
  active?: boolean;
}

export const PlayerAvatar: React.FC<Props> = ({ active, ...rest }) => <Avatar {...rest} pulsing={active} />;
