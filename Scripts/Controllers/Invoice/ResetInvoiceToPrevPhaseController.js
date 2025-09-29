lssMvcApp.controllerProvider.register("ResetInvPrevPhaseCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', '$route', '$templateCache', function ($scope, $sce, $timeout, $http, commonLssService, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Reset Invoice To Previoius Phase");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmResetInvToPrevPhase) != 'undefined')
        confirmLeavePage(event, $scope.frmResetInvToPrevPhase.$dirty, commonLssService.getTarget())
    });

    //var url = window.location.hash;
    //var Ids = url.substring(url.lastIndexOf('/') + 1);
    //var invIds = Ids.split(",")[0];    
    //var _popupIndicator = Ids.split(",")[1];    
    var selectedInvId = 0;        
    //$scope.Labels = GetScreenLocalizationLabels("ResetInvToPrevPhase");
    $scope.Labels = commonLssService.getCurrentLabels();

    var params = commonLssService.getPopupParameters();
    var invIds = params.invIds;

    if (commonLssService.isPopupOpen()) {
        // $('#layoutHeader').hide(); //Hide the layout header.
        // $('#layoutFooter').hide(); //Hide the layout footer.
        $('#btnClose').hide();
    }          

    var invId = invIds.split("~");
    debugger
    if (invId.length > 1)
    {
        $scope.invoicevm = invId[0];
        $scope.showInvSelection = true;
        var newObject = [];
        for (var i = 0; i < invId.length; i++) {
            newObject.push({ invoiceId: invId[i]});           
        }        
        $scope.invoices = newObject;
    }
    else {
        $scope.showPhaseSelection = true;
        $.ajax({
            url: getresetinvoicephasesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: invId,
                currentPhaseCode: localStorageService.get("invPhaseCode"),
            },
            dataType: "json",
            async: false,
            success: function (result) {                
                $scope.phases = result;
                $scope.phasevm = result[0].Code;
                $("#lblInvId").text(invId);
            }
        });
    }

    $scope.btnInvOK = function () {
        
        selectedInvId = $scope.invoicevm;
        $.ajax({
            url: getresetinvoicephasesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: selectedInvId,
                currentPhaseCode: localStorageService.get("invPhaseCode"),
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.phases = result;
                $scope.phasevm = result[0].Code;
                $("#lblInvId").text(selectedInvId);
                $scope.showInvSelection = false;
                $scope.showPhaseSelection = true;
                
                selectedInvId = [selectedInvId]
            }
        });
    }

    $scope.$watch('phasevm', function (value) {
        var pName = "";
        if (value === "ANA") { pName = "Analysis"; }
        else if (value === "RVW") { pName = "QA Review"; }
        else if (value === "RES") { pName = "Resolution"; }
        $scope.Labels.chkBoxViewInvInAnalysis = "View invoice in " + pName;
    });

    $scope.btnPhaseOK = function () {        
        var phasecode = $scope.phasevm;
        if (selectedInvId === 0)
        {
            selectedInvId = invId;
        }

        var pCode = "";
        var pName = "";

        switch (phasecode) {
            case "ANA":
                pCode = "ANA";
                pName = "Analysis";
                break;
            case "RVW":
                pCode = "RVW";
                pName = "QA Review";
            case "RES":
                pCode = "RES";
                pName = "Resolution";
        }

        $.ajax({
            url: resetmilestoneAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: selectedInvId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                fromPhase: localStorageService.get("invPhaseCode"),
                toPhase: phasecode
            },
            dataType: "json",
            async: false,
            success: function (result) {
                
                if ($scope.viewInvInAnalysis) {

                    var selectedinvoiceswithMatter = localStorageService.get("selectedinvoiceswithMatter");
                    selectedinvoiceswithMatter = selectedinvoiceswithMatter.filter(obj => obj.Invoiceid == selectedInvId[0]);
                    localStorageService.add("selectedinvoiceswithMatter", selectedinvoiceswithMatter);

                    localStorageService.add("invPhaseCode", pCode);
                    localStorageService.add("invPhaseName", pName);
                    localStorageService.add("selectedinvoices", selectedInvId[0]);
                    window.parent.location.href = returnFullUrl("/Invoice/InvoicePhasesLineItems");
                    window.parent.$("#dialog").data("kendoWindow").close();
                }
                else {
                    window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
                    window.parent.$("#dialog").data("kendoWindow").close();
                }
            }
        });
    }
    
}]);