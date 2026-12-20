import {createWorker} from './index.js';
import {publicStudy} from './public-access.js';
export default publicStudy(createWorker(),{trustedIdentity:false});
