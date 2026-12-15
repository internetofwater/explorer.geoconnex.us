import { GoogleAnalyticsProvider } from '@/services/logger/ga/ga.service';
import { Logger } from '@/services/logger/logger.service';

export const logger = new Logger([new GoogleAnalyticsProvider()]);
