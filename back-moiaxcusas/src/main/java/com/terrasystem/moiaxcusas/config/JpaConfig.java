package com.terrasystem.moiaxcusas.config;

import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JpaConfig {

    @Bean
    public static BeanFactoryPostProcessor flywayBeforeJpa() {
        return (ConfigurableListableBeanFactory beanFactory) -> {
            BeanDefinition bd = beanFactory.getBeanDefinition("entityManagerFactory");
            bd.setDependsOn("flyway");
        };
    }
}
