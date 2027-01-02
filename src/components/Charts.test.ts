jest.mock('d3-array', () => ({
  sum: (values: number[]) => values.reduce((acc, value) => acc + value, 0)
}));

import { _getTransactionsWithGrouping } from './Charts';
import { RootState } from '../reducers';

describe('_getTransactionsWithGrouping', () => {
  it('sums linked transactions for valid groups', () => {
    const state = {
      transactions: {
        data: [
          { id: 'a', date: '2018-01-01', amount: -100 },
          { id: 'b', date: '2018-01-02', amount: 40 },
          { id: 'c', date: '2018-01-03', amount: -25 }
        ],
        groups: {
          a_b: { primaryId: 'a', linkedIds: ['b'] }
        }
      }
    } as unknown as RootState;

    const result = _getTransactionsWithGrouping(state);
    expect(result).toEqual([
      { id: 'a', date: '2018-01-01', amount: -60 },
      { id: 'c', date: '2018-01-03', amount: -25 }
    ]);
  });

  it('ignores stale group IDs referencing deleted transactions without throwing', () => {
    const state = {
      transactions: {
        data: [
          { id: 'b', date: '2018-01-02', amount: 40 },
          { id: 'c', date: '2018-01-03', amount: -25 },
          { id: 'd', date: '2018-01-04', amount: -10 }
        ],
        groups: {
          a_b: { primaryId: 'a', linkedIds: ['b'] },
          c_d_e: { primaryId: 'e', linkedIds: ['c', 'd'] }
        }
      }
    } as unknown as RootState;

    const result = _getTransactionsWithGrouping(state);
    expect(result).toEqual([
      { id: 'b', date: '2018-01-02', amount: 40 },
      { id: 'c', date: '2018-01-03', amount: -35 }
    ]);
  });
});
