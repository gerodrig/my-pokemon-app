import { Pokemon } from './pokemon.entity';

describe('PokemonEntity', () => {
  it('Should create a Pokemon instance', () => {
    const pokemon = new Pokemon();

    expect(pokemon).toBeInstanceOf(Pokemon);
  });

  it('Should have pokemon properties', () => {
    const pokemon = new Pokemon();

    pokemon.id = 1;
    pokemon.name = '';
    pokemon.type = 'Electric';
    pokemon.hp = 10;
    pokemon.sprites = ['sprite1.png', 'sprite2.png'];

    console.log(JSON.stringify(pokemon));

    expect(JSON.stringify(pokemon)).toEqual(
      '{"id":1,"name":"","type":"Electric","hp":10,"sprites":["sprite1.png","sprite2.png"]}',
    );
  });
});
