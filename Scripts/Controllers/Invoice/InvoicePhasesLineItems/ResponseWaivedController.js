lssMvcApp.controllerProvider.register("ResponseWaivedCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Response Waived");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmResponseWaived) != 'undefined')
        confirmLeavePage(event, $scope.frmResponseWaived.$dirty, commonLssService.getTarget())
    });

    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    //var url = window.location.hash;
    //var QueryStringValues = url.substring(url.lastIndexOf('/') + 1);

    var params = commonLssService.getPopupParameters();
    if (params !== undefined) {
        $scope.InvoiceId = params.InvoiceId;
        $scope.FirmNotificationDate = params.FirmNotificationDate.toString().replace(/[~]/g, "/");
        $scope.CurrentMilestone = params.CurrentMilestone;
    }
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("ResponseWaived");
    localStorageService.add("RWClose", null);
    $scope.Labels = commonLssService.getCurrentLabels();    

    //angular.element(document).ready(function () {
    $scope.notifyDate = kendo.toString(kendo.parseDate(new Date()), 'MM/dd/yyyy');
    //});

    $("#btnOK").on("click", function () {
        localStorageService.add("RWClose", "OK");
        var NextMilestone;
        var validator = $("#DivNotifyDate").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            if (CheckAllDateValidations() === true) {
                if ($scope.chkResponseWaived == "R") {
                    NextMilestone = "AFR";
                }
                else {
                    NextMilestone = "AWV";

                }
                $.ajax({
                    url: UpdateFirmResponseDateAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        empId: localStorageService.get("userProfileData").EmployeeId,
                        invoiceId: $scope.InvoiceId,
                        CurrentMilestone: $scope.CurrentMilestone,
                        date: $scope.notifyDate,
                        NextMilestone: NextMilestone

                    },
                    dataType: "json",
                    async: true,
                    success: function (result) {
                        window.parent.$("#dialogResponse").data("kendoWindow").close();
                    },
                    error: function (result) {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
                    }
                });
            }
            else {
                showLssMessage("Legal Solution Suite", $scope.ValidationMessage);
            }
        }
        
    });

    function CheckAllDateValidations()
    {
      $scope.IsValid = true;
        var ValidationMessage;
        if (CheckisValidDate($scope.notifyDate) === false || typeof $scope.notifyDate === 'undefined')
        {
            $scope.ValidationMessage = "The Response Date is not a valid date or is not in the correct format. Please use the following date format: MM/DD/YYYY";
            $scope.IsValid = false;
        }
        if (xCompareDates($scope.notifyDate, $scope.FirmNotificationDate) === true)
        {
            $scope.ValidationMessage = "Response/Waived Date can't be less than the notification date.";
            $scope.IsValid = false;
        }
        if (IsDateGreaterThanToday($scope.notifyDate, new Date()) === true)
        {
            $scope.ValidationMessage = "Response/Waived Date can't be greater than today's date.";
            $scope.IsValid = false;
        }
        return $scope.IsValid;
    }


    function CheckisValidDate(myDate) {
        (myDate instanceof Date);
    }
    function IsDateGreaterThanToday(RespondDate) {
        if (new Date() > new Date(RespondDate))
        {
            return false; 
        }
        else {
            return true;
        }
    }


    function xCompareDates(date_string1, date_string2) {
        var parts1 = date_string1.split("/");
        var parts2 = date_string2.split("/");
        var date1 = new Date(parts1[2], parts1[0] - 1, parts1[1]);
        var date2 = new Date(parts2[2], parts2[0] - 1, parts2[1]);
            if (date1 < date2)
                return true;
            else
                return false;
    }

}]);