import { withOp, withoutDone, type PhotoOp } from './photo-queue';

describe('photos.pending', () => {
  it('uploads a photo once', () => {
    const q = withOp(withOp([], { op: 'upload', id: 'a' }), { op: 'upload', id: 'a' });
    expect(q).toEqual([{ op: 'upload', id: 'a' }]);
  });

  it('removing a photo drops its pending upload', () => {
    const q = withOp([{ op: 'upload', id: 'a' }, { op: 'upload', id: 'b' }], { op: 'remove', id: 'a' });
    expect(q).toEqual([{ op: 'upload', id: 'b' }, { op: 'remove', id: 'a' }]);
  });

  it('revoking replaces everything, since every copy goes', () => {
    expect(withOp([{ op: 'upload', id: 'a' }, { op: 'remove', id: 'b' }], { op: 'wipe' })).toEqual([{ op: 'wipe' }]);
  });

  it('a done step leaves the queue, unless the queue changed meanwhile', () => {
    const q: PhotoOp[] = [{ op: 'upload', id: 'a' }, { op: 'upload', id: 'b' }];
    expect(withoutDone(q, { op: 'upload', id: 'a' })).toEqual([{ op: 'upload', id: 'b' }]);
    expect(withoutDone([{ op: 'wipe' }], { op: 'upload', id: 'a' })).toEqual([{ op: 'wipe' }]);
  });
});
