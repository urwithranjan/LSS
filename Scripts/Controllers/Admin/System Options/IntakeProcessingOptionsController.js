lssMvcApp.controllerProvider.register("IntakeProcessingOptCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
     $scope.$on("fieldSettingsLoaded", function (e, labels) {
    commonLssService.setTitle("Intake Processing");
  
    var Env = localStorageService.get("userProfileData").EnvId;
    var  SysprocessingOptId;
    $scope.Label = commonLssService.getCurrentLabels();
        
    $scope.Yes = $scope.Label.Yes;
    $scope.No = $scope.Label.No;
    $scope.Save = $scope.Label.Save;
    
    $scope.rbtReqDivOfficeMatch = "N";
    //$scope.IntakeProcessingData = [];

    $http({
        method: 'GET',
        cache: false,        
        url: getintakeprocessingoptions,
        params: {
            envId: Env
        }

    }).success(function (data) {       
        $scope.Data = data[0];       
        SysprocessingOptId = data[0].SysprocessingOptId
        console.log($scope.Data);
        
    }).error(function (data) {
        console.log(data);

    });

    $scope.SaveOptions = function() {        
        var AutobotEmailFromAddress = $scope.Data.AutobotEmailFromAddress === undefined ? '' : $scope.Data.AutobotEmailFromAddress;
        var PreScreenExtName = $scope.Data.PreScreenExtName === undefined ? '' : $scope.Data.PreScreenExtName;
        var IntakeLoadName = $scope.Data.IntakeLoadName === undefined ? '' : $scope.Data.IntakeLoadName;
        var PreCodeExtName = $scope.Data.PreCodeExtName === undefined ? '' : $scope.Data.PreCodeExtName;
        var TKInitialsLength = $scope.Data.TKInitialsLength === undefined ? '' : $scope.Data.TKInitialsLength;
        var ProcessOfflineThreshold = $scope.Data.ProcessOfflineThreshold === undefined ? '' : $scope.Data.ProcessOfflineThreshold;
        var NumOfMinutesToLockSubAfterUpdate = $scope.Data.NumOfMinutesToLockSubAfterUpdate === undefined ? '' : $scope.Data.NumOfMinutesToLockSubAfterUpdate;
        var ExpenseLimitAmt = $scope.Data.ExpenseLimitAmt === undefined ? '' : $scope.Data.ExpenseLimitAmt;

        var flag = true;
        var message = "You have not fully completed the form.Please check your entries and resubmit." + '<br />' + '<br />';

        if (AutobotEmailFromAddress == '' ) {
            message = message + "" + "\u2022 'Autobot Email From Address' can not be blank." + '<br />'
            flag = false;
        }

        if (!isValidEmailAddress(AutobotEmailFromAddress)) {
            message = message + "" + "\u2022 '" + AutobotEmailFromAddress + "' is not a valid Email Address." + '<br />'
            flag = false;
        }

        if (ProcessOfflineThreshold == '') {
            message = message + "" + "\u2022 'Offline Threshold Amount' can not be blank." + '<br />'
            flag = false;
        }
        else {
            if (!validateInt(ProcessOfflineThreshold)) {
                message = message + "" + "\u2022 Numeric value is required for 'Offline Threshold Amount.'" + '<br />'
                flag = false;
            }
        }             
        
        if (NumOfMinutesToLockSubAfterUpdate == '') {
            message = message + "" + "\u2022 'Number Of Minutes To Lock Submission After Update' can not be blank." + '<br />'
            flag = false;
        }
        else {
            if (!validateInt(NumOfMinutesToLockSubAfterUpdate)) {
                message = message + "" + "\u2022 Numeric value is required for 'Number Of Minutes To Lock Submission After Update.'" + '<br />'
                flag = false;
            }
        }

        if (ExpenseLimitAmt == '') {
            message = message + "" + "\u2022 'Expense Limit Amount:' can not be blank." + '<br />'
            flag = false;
        }
        else {
            if (!validateInt(ExpenseLimitAmt)) {
                message = message + "" + "\u2022 Numeric value is required for 'Expense Limit Amount.'" + '<br />'
                flag = false;
            }
        }

        if (PreScreenExtName == '') {
            message = message + "" + "\u2022 'Pre Screen Ext Name' can not be blank." + '<br />'
            flag = false;
        }
        if (IntakeLoadName == '') {
            message = message + "" + "\u2022 'Intake Load Name' can not be blank." + '<br />'
            flag = false;
        }

        if (PreCodeExtName == '') {
            message = message + "" + "\u2022 'Pre Code External Name' can not be blank" + '<br />'
            flag = false;
        }

        if (TKInitialsLength == '') {
            message = message + "" + "\u2022 'Pre Code External Name' can not be blank" + '<br />'
            flag = false;
        }
        
        if (flag == false) {
            bootbox.alert({ message: message, title: "Warning" });
        }
        else {



            $http({
                method: 'GET',
                cache: false,
                url: updateintakeProcessingOptions,
                params: {
                    envId: Env,
                    SystemProcessingOptionsIntakeId: SysprocessingOptId,
                    ReqDivOffMatchForAutoMatchWithMatterInd: $scope.Data.ReqDivOffMatchForAutoMatchWithMatterInd,
                    ValInvoiceSeqInd: $scope.Data.ValInvoiceSeqInd,
                    AllowCloseMatterMatchForAutoMatchWithMatterInd: $scope.Data.AllowCloseMatterMatchForAutoMatchWithMatterInd,
                    AllowCloseClaimNumMatchForAutoMatchWithMatterInd: $scope.Data.AllowCloseClaimNumMatchForAutoMatchWithMatterInd,
                    ReturnPossiblesAcrossFirmsForFirmEmployeeInd: $scope.Data.ReturnPossiblesAcrossFirmsForFirmEmployeeInd,
                    ReturnPossiblesAcrossDivOfficesForFirmEmployeeInd: $scope.Data.ReturnPossiblesAcrossDivOfficesForFirmEmployeeInd,
                    ReturnPossiblesAcrossDivsForFirmEmployeeInd: $scope.Data.ReturnPossiblesAcrossDivsForFirmEmployeeInd,
                    ReturnPossiblesAcrossFirmsForDivEmployeeInd: $scope.Data.ReturnPossiblesAcrossFirmsForDivEmployeeInd,
                    ReturnPossiblesAcrossDivOfficesForDivEmployeeInd: $scope.Data.ReturnPossiblesAcrossDivOfficesForDivEmployeeInd,
                    ReturnPossiblesAcrossDivsForDivEmployeeInd: $scope.Data.ReturnPossiblesAcrossDivsForDivEmployeeInd,
                    AllowNewMatterCreationThroughIntakeInd: $scope.Data.AllowNewMatterCreationThroughIntakeInd,
                    IncCloseMatchesOnMatterNamePossiblesInd: $scope.Data.IncCloseMatchesOnMatterNamePossiblesInd,
                    IncCloseMatchesOnClaimNumberPossiblesInd: $scope.Data.IncCloseMatchesOnClaimNumberPossiblesInd,
                    IncSharedWordMatchesOnMatterNamePossiblesInd: $scope.Data.IncSharedWordMatchesOnMatterNamePossiblesInd,
                    IncSimiliarWordMatchesOnMatterNamePossiblesInd: $scope.Data.IncSimiliarWordMatchesOnMatterNamePossiblesInd,
                    IncSoundAlikeWordMatchesOnMatterNamePossiblesInd: $scope.Data.IncSoundAlikeWordMatchesOnMatterNamePossiblesInd,
                    UseFirmFficeForDupDubCheckInd: $scope.Data.UseFirmFficeForDupDubCheckInd,
                    UseInvoiceDateForDupSubCheckInd: $scope.Data.UseInvoiceDateForDupSubCheckInd,
                    UseFirmInvoiceNumberForDupSubCheckInd: $scope.Data.UseFirmInvoiceNumberForDupSubCheckInd,
                    ProcessOfflineThreshold: $scope.Data.ProcessOfflineThreshold,
                    AllowInitialAndFirstfinalSubsToGenerateNewMatterInd: $scope.Data.AllowInitialAndFirstfinalSubsToGenerateNewMatterInd,
                    NumOfMinutesToLockSubAfterUpdate: $scope.Data.NumOfMinutesToLockSubAfterUpdate,
                    AllowIntakeUserToReqEmailNotification: $scope.Data.AllowIntakeUserToReqEmailNotification,
                    AutobotEmailFromAddress: $scope.Data.AutobotEmailFromAddress,
                    ValidateClaimRepNumberAgainst: $scope.Data.ValidateClaimRepNumberAgainst,
                    DisplayGlobalActionItemInd: $scope.Data.DisplayGlobalActionItemInd,
                    UseClaimRepInAdditionalHeaderInd: $scope.Data.UseClaimRepInAdditionalHeaderInd,
                    ExpenseLimitAmt: $scope.Data.ExpenseLimitAmt,
                    PreScreenExtName: $scope.Data.PreScreenExtName,
                    IntakeLoadName: $scope.Data.IntakeLoadName,
                    PreCodeExtName: $scope.Data.PreCodeExtName,
                    PreCodeExtInd: $scope.Data.PreCodeExtInd,
                    TKInitialsLength: $scope.Data.TKInitialsLength,
                    ClaimNumberEntryRequInd: $scope.Data.ClaimNumberEntryRequInd,
                    FirmInvoiceNumberDupEditInd: $scope.Data.FirmInvoiceNumberDupEditInd,
                    ClaimNOInClientMatterIdInd: $scope.Data.ClaimNOInClientMatterIdInd,
                    AllowNegativeAmountForLineitems: $scope.Data.AllowNegativeAmountForLineitems,
                    FirmInvoiceNumberDupAllFirmMattersEditInd: $scope.Data.FirmInvoiceNumberDupAllFirmMattersEditInd

                }

            }).success(function (data) {
                showLssNotification('', $scope.Label.SuccessMessage, 'success');
                //bootbox.alert({ message: $scope.Label.SuccessMessage, title: "Success" });
            }).error(function (data) {
                console.log(data);

            });

        }


       return false;

    }


    function isValidEmailAddress(emailAddress) {
        var emailAddresses = emailAddress.split(new RegExp("[,;]"));
        var len = emailAddresses.length;
        for (var i = 0; i < len; i++) {
            var email = emailAddresses[i];
            if (!isValidEmailAddress1(email)) {
                return false;
                break;
            }

        }

        return true;

    }


    function isValidEmailAddress1(email) {
        var reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;
        if (reg.test(email)) {
            return true;
        }
        else {
            return false;
        }


    }
    
    SetFocus('StatusY', 1000, 1);
    function validateInt(num) {
        return $.isNumeric(num);
    }
         });
}]);