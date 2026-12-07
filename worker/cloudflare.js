import {createWorker} from './index.js';
import {createStudyAPI} from './study-api.js';
export default createStudyAPI(createWorker());
