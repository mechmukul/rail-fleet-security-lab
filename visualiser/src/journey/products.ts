// The only file that names a company or its products. Descriptions come from the
// company’s public website.
import type { ProductId } from './types';

export const MAKER = 'Petards Rail (eyeTrain)';
export const PRODUCTS: Record<ProductId, { name: string; does: string; security: string }> = {
  dco: {
    name: 'Driver controlled operation (DCO)',
    does: 'Outside cameras show the driver the platform edge on a screen in the cab, so they can see whether the doors are clear.',
    security: 'The driver must be able to trust that the picture is live and from this train.',
  },
  asdo: {
    name: 'Selective doors (ASDO and CSDE)',
    does: 'Compares the train’s length with the platform’s and releases only the doors that are at the platform, on the correct side.',
    security: 'Its station database is updated remotely, so each update should prove where it came from before it is used.',
  },
  pteye: {
    name: 'PTeye',
    does: 'A camera aimed at trap and drag incidents, where someone is caught in a closing door.',
    security: 'A newer device can have its own identity and signed software from the first day.',
  },
  cctv: {
    name: 'Onboard CCTV',
    does: 'Records inside and outside the train.',
    security: 'Many small devices over many years. Each one needs an identity, updates and an owner.',
  },
  count: {
    name: 'Passenger counting',
    does: 'Counts how many people are on board.',
    security: 'Planners act on the number, so a false one can cause poor decisions.',
  },
  eyebos: {
    name: 'eyeBOS',
    does: 'A web portal with a live fleet map, camera views, system logs, user roles and a record of every action.',
    security: 'A natural place to show which trains have certificates that will end soon.',
  },
};
