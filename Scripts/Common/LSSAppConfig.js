(function () {
    'use strict';
    angular
      .module('lssMvc')
      .config(AppConfig);
    AppConfig.$inject = ['$stateProvider', '$urlRouterProvider', '$ocLazyLoadProvider'];
    function AppConfig($stateProvider, $urlRouterProvider, $ocLazyLoadProvider) {
        $ocLazyLoadProvider.config({
            debug: false,
            events: true,
        });
        //$stateProvider.state('Approval Phrase', {
        //    url: '/Approval Phrase',
        //    templateUrl: 'Views/Admin/LetterFormat/Partials/_ApprovalPhrase.html'

        //})



        $stateProvider.state('ApprovalPhrase', {
            url: '/ApprovalPhrase',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_ApprovalPhrase.html'

        })

        $stateProvider.state('ExternalAddresses', {
            url: '/ExternalAddresses',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_ExternalAddress.html'

        })
        $stateProvider.state('CommonLetterFormat', {
            url: '/CommonLetterFormat',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_CommonLetterFormat.html'

        })

        $stateProvider.state('AddFormat', {
            url: '/AddFormat',
            params: {
                obj: null
            },
            templateUrl: 'Views/Admin/LetterFormat/Partials/_CommonAddLetterFormat.html'
        })

        $stateProvider.state('EditFormat', {
            url: '/EditFormat',
            params: {
                obj: null
            },
            templateUrl: 'Views/Admin/LetterFormat/Partials/_CommonAddLetterFormat.html'

        })

        $stateProvider.state('EditNotificationFormat', {
            url: '/EditNotificationFormat',
            params: {
                obj: null
            },
            templateUrl: 'Views/Admin/LetterFormat/Partials/_NotificationAddEditLetterFormat.html'
        })

        $stateProvider.state('NotificationComment',
        {
            url: '/NotificationComment',
            params: {
                obj: null
            },
            templateUrl: 'Views/Admin/LetterFormat/Partials/_NotificationComment.html'
        })


        $stateProvider.state('MatterManagerAssignmentLetter', {
            url: '/MatterManager',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_MatterManagerList.html',
        })

        $stateProvider.state('MatterManageList', {
            url: '/MatterManageList',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_MatterManagerList.html',
        })
        $stateProvider.state('assignmentLetterElement', {
            url: '/assignmentLetterElement/:_envid/:LetterTypeLobId',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_AssignmentLetterElements.html'
        })
        $stateProvider.state('ViewPara', {
            url: '/ViewPara/:_envid/:LetterTypeLobId',
            templateUrl: 'Views/Admin/LetterFormat/Partials/_ViewPara.html',
            resolve: {
                //load you js here
                //loadMyFiles: function ($ocLazyLoad) {
                //    return $ocLazyLoad.load({
                //        insertBefore: '#mattermangament',
                //        name: 'lssMvc',
                //        files: [
                //        '~/../../../Scripts/Controllers/Admin/Letter Format/MatterManagerViewParaController.js',
                //        ]
                //    })
                //}
            }
        })


        $stateProvider.state('DocPermissions', {
            url: '/DocPermissions/:_envid/:LetterTypeLobId',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_DocPermission.html',
            resolve: {
                //load you js here
                //loadMyFiles: function ($ocLazyLoad) {
                //    return $ocLazyLoad.load({
                //        insertBefore: '#mattermangament',
                //        name: 'lssMvc',
                //        files: [
                //        '~/../../../Scripts/Controllers/Admin/Letter Format/MatterManagerViewParaController.js',
                //        ]
                //    })
                //}
            }
        })
        //System option Routing
        $stateProvider
        .state('UserGroupProcessingOptions', {
            url: '/UserGroupOption',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_UserGroupOption.html',
            controller: 'UserGroupOptionCtrl'

        })
        $stateProvider
        .state('AttorneyRatingFactor', {
            url: '/AttorneyRatingFactor',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_AttorneyRatingFactor.html',
            controller: 'AttorneyRatingFactorCtrl'

        })

        $stateProvider
       .state('AttorneyRatingFactorScale', {
           url: '/AttorneyRatingFactorScale',
           templateUrl: 'Views/Admin/SystemOptions/Partials/_AttorneyRatingFactorScale.html',
           controller: 'AttorneyRatingFactorScaleCtrl'

       })

        $stateProvider
     .state('BillingCycleRules', {
         url: '/BillingCycleRules',
         templateUrl: 'Areas/Admin/Views/SystemOptions/Partials/_BillingCycleRules.html',
         controller: 'BillingCycleRulesCtrl'

     })

        $stateProvider
       .state('MatterProcessingOptions', {
           url: '/MatterProcessingOptions',
           templateUrl: 'Views/Admin/SystemOptions/Partials/_MatterProcessingOption.html',
           controller: 'MatterProcessingCtrl'

       })

        $stateProvider.state('MatterProcessingOptionLawFirm', {
            url: '/MatterProcessingOptionLawFirm',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_MatterProcessingOptionLawFirm.html',
            controller: 'MatterProcessingLawFirmCtrl'

        })


        $stateProvider
      .state('SystemProcessingOptions', {
          url: '/SystemProcessingOptions',
          templateUrl: 'Views/Admin/SystemOptions/SystemProcessingOptions.htm'
      })


        $stateProvider.state('EventTypeMaintenance', {
            url: '/EventTypeMaintenance',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_EventTypeMaintenance.html'

        })

        $stateProvider.state('AddEvent', {
            url: '/AddEvent',
            params: {
                obj: null
            },
            templateUrl: 'Views/Admin/SystemOptions/Partials/_AddEvent.html'

        })

        $stateProvider.state('EventDependency', {
            url: '/EventDependency',
            params: {
                obj: null
            },
            templateUrl: 'Views/Admin/SystemOptions/Partials/_EventTypeDependency.html'

        })

        $stateProvider.state('DivisionLineOfBusinessMaintenance', {
            url: '/DivisionLineOfBusinessMaintenance',
            templateUrl: 'Views/Admin/SystemOptions/DivisionLineOfBusinessMaintenance.htm'

        })

        $stateProvider.state('DivisionPracticeAreaMaintenance', {
            url: '/DivisionPracticeAreaMaintenance',
            templateUrl: 'Views/Admin/SystemOptions/DivisionPracticeAreaMaintenance.htm'

        })
        $stateProvider.state('IntakeProcessingOptions', {
            url: '/IntakeProcessingOptions',
            templateUrl: 'Views/Admin/SystemOptions/IntakeProcessingOptions.htm'

        })
        $stateProvider.state('EvalSpecialFactorCodes', {
            url: '/EvalSpecialFactorCodes',
            templateUrl: 'Views/Admin/SystemOptions/EvalSpecialFactorCodes.htm'

        })
        $stateProvider.state('FilterCriteriaConfig', {
            url: '/FilterCriteriaConfig',
            templateUrl: 'Views/Admin/SystemOptions/FilterCriteriaConfig.htm'

        })

        $stateProvider.state('ParentCompanyOptions', {
            url: '/ParentCompanyOptions',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_ParentCompanyOptions.html',
            controller: 'ParentCompanyOptionsCtrl'
        })

        $stateProvider.state('EmailTypes', {
            url: '/EmailTypes',
            templateUrl: 'Views/Admin/SystemOptions/Partials/_EmailTypes.html',
            controller: 'EmailTypesCtrl'
        })

        $stateProvider.state('UcodeSets', {
            url: '/UcodeSets',
            templateUrl: 'Views/Admin/SystemOptions/UcodeSets.htm'
        })


        $stateProvider.state('SystemProcessingParentCompanyOptions', {
            url: '/SystemProcessingParentCompanyOptions',
            templateUrl: 'Views/Admin/SystemOptions/SystemProcessingParentCompanyOptions.htm'
        })

        $stateProvider.state('HelpMaintPermissions', {
            url: '/HelpMaintPermissions',
            templateUrl: 'Views/Admin/SystemOptions/_HelpMaintPermission.html'
        })

        $stateProvider
            .state('AddressVerifyConfig', {
                url: '/AddressVerifyConfig',
                templateUrl: 'Views/Admin/SystemOptions/Partials/_AddressVerificationConfig.html',
                controller: 'AddressVerifyConfigCtrl'
            })

        $stateProvider.state('HelpMaintenance', {
            url: '/HelpMaintenance',
            templateUrl: 'Views/Admin/SystemOptions/_HelpMaintenance.html'
        })
    }

})();
