import { toCreateOrderRequest } from './toCreateOrderRequest'

describe('toCreateOrderRequest', () => {
  it('combines the cart temple and lines with the devotee details', () => {
    const request = toCreateOrderRequest(
      {
        templeId: 'sabarimala',
        lines: [
          { offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 2 },
          { offeringId: 'sabarimala-2', name: 'Archana', unitPrice: 50, quantity: 1 },
        ],
      },
      {
        devoteeName: 'Lakshmi Nair',
        phone: '9876543210',
        nakshatra: 'Rohini',
        offeringDate: '2027-01-15',
      },
    )

    expect(request).toEqual({
      templeId: 'sabarimala',
      devoteeName: 'Lakshmi Nair',
      phone: '9876543210',
      nakshatra: 'Rohini',
      offeringDate: '2027-01-15',
      lines: [
        { offeringId: 'sabarimala-1', quantity: 2 },
        { offeringId: 'sabarimala-2', quantity: 1 },
      ],
    })
  })
})
