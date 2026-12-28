import { AppDispatch } from '../store';
import { Call, callConnected, CallType, clearCall, setCall } from '../store/callSlice';
import { notify, request } from './socket';
import { toast } from './toast';

/** Rings the partner's phone. The server decides who the partner is. */
export async function startCall(dispatch: AppDispatch, type: CallType): Promise<void> {
  dispatch(setCall({ callId: null, type, phase: 'calling', connectedAt: null }));
  const ack = await request('call:offer', { type, sdp: null });
  if (ack.success) dispatch(setCall({ callId: ack.callId, type, phase: 'calling', connectedAt: null }));
  else {
    dispatch(clearCall());
    toast(ack.error ?? 'Could not place the call', 'error');
  }
}

export async function acceptCall(dispatch: AppDispatch, call: Call): Promise<void> {
  const ack = await request('call:answer', { callId: call.callId, sdp: null });
  if (ack.success) dispatch(callConnected(Date.now()));
  else dispatch(clearCall());
}

export function endCall(dispatch: AppDispatch, call: Call): void {
  notify('call:end', { callId: call.callId, status: call.phase === 'incoming' ? 'rejected' : 'ended' });
  dispatch(clearCall());
}
