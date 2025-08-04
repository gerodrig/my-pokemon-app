import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsService } from './pokemons.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';

describe('PokemonsService', () => {
  let service: PokemonsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PokemonsService],
    }).compile();

    service = module.get<PokemonsService>(PokemonsService);
  });

  it('Should be defined', () => {
    expect(service).toBeDefined();
  });

  it('Should create a Pokemon', async () => {
    const data = { name: 'Mimi', type: 'Legendary' };

    const result = await service.create(data);

    expect(result).toEqual({
      hp: 0,
      name: 'Mimi',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(Number),
      sprites: [],
      type: 'Legendary',
    });
  });

  it('Throw an error if pokemon exists', async () => {
    const data = { name: 'Mimi', type: 'Legendary' };

    await service.create(data);

    try {
      await service.create(data);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
    }
  });

  it('Should return a Pokemon if it exists', async () => {
    const id = 573;

    const result = await service.findOne(id);

    expect(result).toEqual({
      id: id,
      name: 'cinccino',
      type: 'normal',
      hp: 75,
      sprites: [
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${573}.png`,
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${573}.png`,
      ],
    });
  });

  it("Should return a 404 error if pokemon doesn't exist", async () => {
    const id = 400_000;

    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    await expect(service.findOne(id)).rejects.toThrow(
      `Pokemon with id ${id} not found`,
    );
  });

  it('Should return a pokemon from cache', async () => {
    const cacheSpy = jest.spyOn(service.pokemonsCache, 'get');
    const id = 1;

    await service.findOne(id);
    await service.findOne(id);

    expect(cacheSpy).toHaveBeenCalledTimes(1);
  });

  it('Should check properties of the Pokmeon', async () => {
    const id = 573;
    const pokemon = await service.findOne(id);

    expect(pokemon).toHaveProperty('id');
    expect(pokemon).toHaveProperty('name');

    expect(pokemon).toEqual(
      expect.objectContaining({
        id: id,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        hp: expect.any(Number),
      }),
    );
  });

  it('Should find all Pokemons and cache them', async () => {
    const pokemons = await service.findAll({ limit: 10, page: 1 });

    expect(pokemons).toBeInstanceOf(Array);
    expect(pokemons.length).toBe(10);

    expect(service.paginatedPokemonsCache.has('10-1')).toBeTruthy();
    expect(service.paginatedPokemonsCache.get('10-1')).toBe(pokemons);
  });

  it('Should return pokemons from cache', async () => {
    const cacheSpy = jest.spyOn(service.paginatedPokemonsCache, 'get');
    const fetchSpy = jest.spyOn(global, 'fetch');
    await service.findAll({ limit: 10, page: 1 });

    await service.findAll({ limit: 10, page: 1 });

    expect(cacheSpy).toHaveBeenCalledTimes(1);
    expect(cacheSpy).toHaveBeenCalledWith('10-1');

    expect(fetchSpy).toHaveBeenCalledTimes(11);
  });

  it('Should update pokemon', async () => {
    const id = 1;
    const dto: UpdatePokemonDto = { name: 'Mimi 2' };

    const updatedPokemon = await service.update(id, dto);

    // console.log(updatedPokemon);
    expect(updatedPokemon).toEqual({
      id: 1,
      name: dto.name,
      type: 'grass',
      hp: 45,
      sprites: [
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png`,
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png`,
      ],
    });
  });

  it('Should NOT update if pokemon was not found', async () => {
    const id = 1_000_000;
    const dto: UpdatePokemonDto = { name: 'Mimi 2' };

    try {
      await service.update(id, dto);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(NotFoundException);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(error.message).toBe(`Pokemon with id ${id} not found`);
    }
  });

  it('Should remove pokemon from cache', async () => {
    const id = 1;
    await service.findOne(id);

    await service.remove(id);

    expect(service.pokemonsCache.get(id)).toBeUndefined();
  });
});
