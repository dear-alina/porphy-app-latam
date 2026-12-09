import { createMemoryCamera } from './camera.memory';

describe('memory camera', () => {
  it('keeps a photo, finds it, and forgets it when removed', async () => {
    const camera = createMemoryCamera();
    const id = await camera.files.save('memory://shot-1');
    expect(camera.files.uriOf(id)).toBe(`memory://${id}`);
    camera.files.remove(id);
    expect(camera.files.uriOf(id)).toBeNull(); // as a photo that is not on this phone
  });

  it('answers the permission it was given', async () => {
    const camera = createMemoryCamera({ permission: 'denied' });
    expect(await camera.requestPermission()).toBe('denied');
    camera.setPermission('granted');
    expect(await camera.requestPermission()).toBe('granted');
  });
});
