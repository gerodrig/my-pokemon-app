import { validate } from 'class-validator';
import { CreatePokemonDto } from './create-pokemon.dto';

describe('CreatePokemonDto', () => {
  it('Should be valid with correct data', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Mew';
    dto.type = 'Psychic';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('Should be invalid if name is not present', async () => {
    const dto = new CreatePokemonDto();
    dto.type = 'Psychic';

    const errors = await validate(dto);

    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
  });

  it('Should be invalid if type is not present', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Minccino';

    const errors = await validate(dto);

    const nameError = errors.find((error) => error.property === 'type');

    expect(nameError).toBeDefined();
  });

  it('Should hp must be positive number', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Mimi';
    dto.type = 'Legendary';
    dto.hp = -1;

    const errors = await validate(dto);
    const hpError = errors.find((error) => error.property === 'hp');
    const constraints = hpError?.constraints;

    expect(hpError).toBeDefined();
    expect(constraints).toEqual({ min: 'hp must not be less than 0' });
  });

  it('Should be invalid with non-string sprites', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Mimi';
    dto.type = 'Legendary';
    dto.sprites = [123, 456] as unknown as string[];

    const errors = await validate(dto);

    const spritesErrors = errors.find((error) => error.property === 'sprites');

    expect(spritesErrors).toBeDefined();
  });

  it('Should be valid with string sprites', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Mimi';
    dto.type = 'Legendary';
    dto.sprites = ['sprite-front.png', 'sprite-back.png'];

    const errors = await validate(dto);

    const spritesErrors = errors.find((error) => error.property === 'sprites');

    expect(spritesErrors).toBeUndefined();
    expect(spritesErrors).toBe(undefined);
  });
});
