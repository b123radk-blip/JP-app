// The object library: ready-made things a scene places instead of designing them (a shoe, a coat, a bus ...). One file
// per object, src/effects/pieces/objects/<name>.js, `export default function <name>(u, opts = {})` returning an Object3D
// built around its own origin: resting on y = 0, centred on x and z, its length along x, its front (what the learner
// should see) toward +z. Sizes in u (the kanji's height). Made by object tasks (Task: object, docs/QWEN.md), checked
// with scripts/object-check.mjs and picture questions; seen alone with the scene type `object-view`.
// The watcher adds one import line per object task below.
export const OBJECTS = {};
import shoe from './shoe.js'; OBJECTS['shoe'] = shoe;
import coat from './coat.js'; OBJECTS['coat'] = coat;
import bus from './bus.js'; OBJECTS['bus'] = bus;
import tv from './tv.js'; OBJECTS['tv'] = tv;
import obj_shoe2 from './shoe2.js'; OBJECTS['shoe2'] = obj_shoe2;
import obj_coat2 from './coat2.js'; OBJECTS['coat2'] = obj_coat2;
import obj_bus2 from './bus2.js'; OBJECTS['bus2'] = obj_bus2;
import obj_tv2 from './tv2.js'; OBJECTS['tv2'] = obj_tv2;
import obj_shoe3 from './shoe3.js'; OBJECTS['shoe3'] = obj_shoe3;
import obj_shower_column from './shower-column.js'; OBJECTS['shower-column'] = obj_shower_column;
import obj_teacup from './teacup.js'; OBJECTS['teacup'] = obj_teacup;
import obj_rice_bowl from './rice-bowl.js'; OBJECTS['rice-bowl'] = obj_rice_bowl;
import obj_kettle from './kettle.js'; OBJECTS['kettle'] = obj_kettle;
import obj_chair from './chair.js'; OBJECTS['chair'] = obj_chair;
import obj_door from './door.js'; OBJECTS['door'] = obj_door;
import obj_wall_clock from './wall-clock.js'; OBJECTS['wall-clock'] = obj_wall_clock;
import obj_book from './book.js'; OBJECTS['book'] = obj_book;
import obj_phone from './phone.js'; OBJECTS['phone'] = obj_phone;
import obj_umbrella from './umbrella.js'; OBJECTS['umbrella'] = obj_umbrella;
import obj_bag from './bag.js'; OBJECTS['bag'] = obj_bag;
import obj_wall_clock2 from './wall-clock2.js'; OBJECTS['wall-clock2'] = obj_wall_clock2;
import obj_teacup2 from './teacup2.js'; OBJECTS['teacup2'] = obj_teacup2;
import obj_bag2 from './bag2.js'; OBJECTS['bag2'] = obj_bag2;
import obj_teacup3 from './teacup3.js'; OBJECTS['teacup3'] = obj_teacup3;
import obj_bag3 from './bag3.js'; OBJECTS['bag3'] = obj_bag3;
import obj_cooking_pot from './cooking-pot.js'; OBJECTS['cooking-pot'] = obj_cooking_pot;
import obj_fridge from './fridge.js'; OBJECTS['fridge'] = obj_fridge;
import obj_desk from './desk.js'; OBJECTS['desk'] = obj_desk;
import obj_bed from './bed.js'; OBJECTS['bed'] = obj_bed;
import obj_window from './window.js'; OBJECTS['window'] = obj_window;
import obj_desk_lamp from './desk-lamp.js'; OBJECTS['desk-lamp'] = obj_desk_lamp;
import obj_envelope from './envelope.js'; OBJECTS['envelope'] = obj_envelope;
import obj_camera from './camera.js'; OBJECTS['camera'] = obj_camera;
import obj_sun_hat from './sun-hat.js'; OBJECTS['sun-hat'] = obj_sun_hat;
import obj_shirt from './shirt.js'; OBJECTS['shirt'] = obj_shirt;
import obj_key from './key.js'; OBJECTS['key'] = obj_key;
import obj_bench from './bench.js'; OBJECTS['bench'] = obj_bench;
import obj_car from './car.js'; OBJECTS['car'] = obj_car;
import obj_bicycle from './bicycle.js'; OBJECTS['bicycle'] = obj_bicycle;
import obj_train_car from './train-car.js'; OBJECTS['train-car'] = obj_train_car;
import obj_bus3 from './bus3.js'; OBJECTS['bus3'] = obj_bus3;
