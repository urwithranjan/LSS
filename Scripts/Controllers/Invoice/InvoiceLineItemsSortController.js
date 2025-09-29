lssMvcApp.controllerProvider.register("InvoiceLineItemsSortCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    commonLssService.setTitle("Invoice Line Items Sort");
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    var tArr = [];
    $scope.isSorting = false;
    $scope.defaultSaveSorting = false;
    //$scope.Labels = GetScreenLocalizationLabels("InvoiceLineItemsSort");
    //$scope.LabelsCommon = GetScreenLocalizationLabels("CommonScreenResources");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.InvLISortGridOptions = {
        selectable: false, sortable: false, navigatable: false,
        scrollable: { virtual: true }, groupable: false,
        resizable: false, pageable: false,
        reorderable: false, filterable: false
    };

    var tArry = [{ key: 'TypeDesc', value: 'line_item_type_cd' },
        { key: 'Date', value: 'task_performed_dt' },
        { key: 'Timekeeper', value: 'timekeeper_initials' },
        { key: 'CompCode', value: 'compliance_cd' },
        { key: 'ReductionTypeCd', value: 'reduction_type_cd' },
        { key: 'InvoiceId', value: 'invoice_id' },
        { key: 'MatterId', value: 'matter_id' },
        { key: 'Appealed', value: 'reason_for_appeal' }];
    // Invoice sort List Grid
    $scope.InvLISortGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLineItemListFilterSearchAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        phaseCd: $scope.PhaseCode
                    },
                    cache: false,
                    success: function (result) {
                        var notSavedItems = JSON.parse(sessionStorage.getItem("SortingItemArray"));
                        if (notSavedItems != undefined && notSavedItems != null) {
                            angular.forEach(result.Sortings, function (v, k) {
                                v.Sequence = '-1';
                            });
                            
                            for (var i = 0; i < notSavedItems.length; i++) {
                                var filteredVal = tArry.filter(x=> x.key == notSavedItems[i].field);
                                if (filteredVal.length > 0) {
                                    angular.forEach(result.Sortings, function (val, keys) {
                                        if (val.InvoiceLIKey == filteredVal[0].value){
                                            val.Sequence = (i + 1).toString();
                                            val.SortOrder = notSavedItems[i].dir;
                                        }
                                    });
                                }
                            }
                        }
                        options.success(result.Sortings);
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            }
        },
        schema: {
            model: {
                id: "InvoiceLIKey",
                fields: {
                    InvoiceLIKey: { type: "string", editable: false },
                    SortOrder: { type: "string", editable: false },
                    Sequence: { type: "string", editable: false },
                    InvoiceLIText: { type: "string", editable: false }
                }
            }
        }
    });

    $scope.InvLISortGridOptions.columns = [
        {
            field: "SortOrder", title: "Select", width: '85px',
            template: '<input type="checkbox" style="margin:0 auto;" width="20px" class="checkbox" name="#=InvoiceLIKey#" #= Sequence > 0 && (SortOrder.toLowerCase() == "asc" ||SortOrder.toLowerCase() == "desc" ) ? "checked=checked" : ""# /> '
        },
        { field: "InvoiceLIText", title: $scope.Labels.InvoiceField },
        {
            field: "SortOrder", title: $scope.Labels.SortOrder,
            template: '<label style="font-weight:500 !important"><input type="radio" class="radioButton" name="#=InvoiceLIKey#" value="asc" #= Sequence > 0 && SortOrder.toLowerCase() == "asc"  ? "checked=checked" : ""# /> ' + $scope.Labels.Asc + '</label> ' +
                    '<label style="font-weight:500 !important"><input type="radio" class="radioButton" name="#=InvoiceLIKey#" value="desc" #= Sequence > 0 && SortOrder.toLowerCase() == "desc" ? "checked=checked" : ""# /> ' + $scope.Labels.Desc + '</label> ' +
                    '<label hidden><input type="radio" hidden class="radioButton" name="#=InvoiceLIKey#" value="" #= Sequence == -1 ? "checked=checked" : ""# /> ' + $scope.Labels.Excluded + '</label>'
        }
    ];


    $scope.InvLISortGridOptions.dataBound = function (e) {
        
        if (!$scope.isSorting) {
            $scope.isSorting = true;
            $scope.SortGridToSequence();
            $scope.CheckRowsForClass();
        }
    };

    $('#InvLISortGrid').on('click', '.radioButton', function () {

        $scope.InvLISortGrid = $('#InvLISortGrid').data("kendoGrid");
        var dataItem = $scope.InvLISortGrid.dataItem($(this).closest('tr'));
        if (this.value == '') {
            dataItem.Sequence = -1;
            dataItem.SortOrder = null;
        }
        else {
            dataItem.Sequence = 99;
            dataItem.SortOrder = this.value;
        }
    });

    $('#InvLISortGrid').on('click', '.checkbox', function () {
        $scope.InvLISortGrid = $('#InvLISortGrid').data("kendoGrid");
        var dataItem = $scope.InvLISortGrid.dataItem($(this).closest('tr'));
        if (this.checked == '') {
            dataItem.Sequence = -1;
            dataItem.SortOrder = null;
            $scope.MoveRowAtBottom(dataItem.uid);
        }
        else {
            dataItem.Sequence = 99;
            if (dataItem.SortOrder == null)
                dataItem.SortOrder = "Asc";
            $scope.MoveRowAtTop(dataItem.uid);
        }
        $scope.CheckRowsForClass();
    });

    $scope.CheckRowsForClass = function () {
        var selectedRadios = $("#InvLISortGrid").find("tbody > tr input[type=radio]")
           .map(function () {
               return {
                   checked: $(this).is(":checked"),
                   value: $(this).attr("value"),
                   row: $(this).closest('tr')
               }
           });



        $.each(selectedRadios, function (key, value) {
            if (value.checked) {
                if (value.value === "asc" || value.value === "desc") {
                    $(value.row).addClass('k-state-selected moveOrder');
                }
                else {
                    $(value.row).removeClass('k-state-selected moveOrder');
                }
            }
        });

        $scope.selectedcheckboxcount = $("#InvLISortGrid").find("tbody > tr input[type=checkbox]:checked").length;

    };

    $scope.Apply = function () {
        var xml = $scope.GenerateXml();
        if (JSON.parse(localStorageService.get("invoiceLISortList")) == "") {

            showLssNotification('', 'Atleast one field must be selected for the sort criteria', 'Error');
            return;

        }
        localStorageService.add("invoiceLISortXml", xml);
        $scope.Cancel();
    };

    $scope.GenerateXml = function () {
        $scope.InvLISortGrid = $('#InvLISortGrid').data("kendoGrid");
        var data = $scope.InvLISortGrid._data;
        var arr = [];
        var sequence = 0;
        var xmlString = '<sort-order>';
        var jsonString = '';
        var textAreaString = '';
        for (var i = 0; i < data.length; i++) {
            if (data[i].Sequence > 0) {
                sequence++;
                data[i].SortOrder = data[i].SortOrder.toUpperCase();
                if (jsonString == '')
                    jsonString = $scope.GetGridColumnName(data[i].InvoiceLIKey) + '~' + data[i].SortOrder;
                else
                    jsonString += ',' + $scope.GetGridColumnName(data[i].InvoiceLIKey) + '~' + data[i].SortOrder;

                textAreaString += data[i].InvoiceLIText + ": " + data[i].SortOrder + ","; //"[Invoice ID:asc,Matter ID:dsc]";
                xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].InvoiceLIKey + '">' + data[i].InvoiceLIText + '</field>';

                var sortingType = "asc";
                if (data[i].SortOrder == "DESC") {
                    sortingType = "desc";
                }
                
                switch ($scope.GetGridColumnName(data[i].InvoiceLIKey)) {
                    case "LINEITEMTYPE":
                        arr.push({ field: "TypeDesc", dir: sortingType });
                        break;
                    case "DATE":
                        arr.push({ field: "Date", dir: sortingType });
                        break;
                    case "TKI":
                        arr.push({ field: "Timekeeper", dir: sortingType });
                        break;
                    case "CC":
                        arr.push({ field: "CompCode", dir: sortingType });
                        break;
                    case "RTYPE":
                        arr.push({ field: "ReductionTypeCd", dir: sortingType });
                        break;
                    case "INVID":
                        arr.push({ field: "InvoiceId", dir: sortingType });
                        break;
                    case "MATID":
                        arr.push({ field: "MatterId", dir: sortingType });
                        break;
                    case "reason_for_appeal":
                        arr.push({ field: "Appealed", dir: sortingType });
                        break;
                    default:
                        break;
                }
            }
        }
        localStorageService.add("invoiceLISortList", JSON.stringify(jsonString));
        localStorageService.add("invoiceLISortListForTextArea", textAreaString);
        sessionStorage.setItem("invoiceLISortingSetAsDefault", $scope.defaultSaveSorting);        
        sessionStorage.setItem("SortingItemArray", JSON.stringify(arr));


        return xmlString + '</sort-order>';
        //return jsonString;
    };

    $scope.Cancel = function () {
        var dialogWindow = window.parent.$('#dialogInvLISort').data("kendoWindow")
        if (dialogWindow) {
            dialogWindow.close();
        }
    };

    $scope.GetGridColumnName = function (field) {
        switch (field) {
            case "line_item_type_cd":
                return 'LINEITEMTYPE';
            case "task_performed_dt":
                return 'DATE';
            case "timekeeper_initials":
                return 'TKI';
            case "compliance_cd":
                return 'CC';
            case "reduction_type_cd":
                return 'RTYPE';
            case "invoice_id":
                return 'INVID';
            case "matter_id":
                return 'MATID';
            default:
                return field;
        }
    };

    $scope.SortGridToSequence = function () {
        $scope.InvLISortGrid = $('#InvLISortGrid').data("kendoGrid");
        var data = $scope.InvLISortGridOptions.dataSource.data();
        var arrayToSort = new Array();
        var j = 0;
        for (var i = 0; i < data.length; i++) {
            if (data[i].SortOrder !== null) {
                arrayToSort[j] = { uid: data[i].uid, sequence: data[i].Sequence };
                j++;
            }
        }
        arrayToSort.sort($scope.sortBy('sequence', false, parseInt));
        for (i = 0; i < arrayToSort.length; i++) {
            var sequence = parseInt(arrayToSort[i].sequence) - 1;
            if ($scope.InvLISortGrid.dataSource.total() - 1 >= sequence && sequence >= 0) {
                $scope.MoveRowPositions(sequence, arrayToSort[i].uid);
            }
        }


        $scope.InvLISortGrid.table.kendoSortable({
            filter: ">tbody >tr",
            hint: function (element) { //customize the hint
                var table = $('<table style="width: 100%;" class="k-grid k-widget"></table>'), hint;
                table.append(element.clone()); //append the dragged element
                table.css("opacity", 0.7);
                return table; //return the hint element
            },
            cursor: "move",
            placeholder: function (element) {
                return $('<tr colspan="4" class="placeholder"></tr>');
            },
            start: function (e) {
                if (!e.sender.draggedElement.hasClass("moveOrder")) e.preventDefault();
            },
            change: function (e) {
                var skip = $scope.InvLISortGrid.dataSource.skip();
                if (typeof skip === 'undefined') {
                    skip = 0;
                }
                $scope.MoveRowPositions(newIndex = e.newIndex + skip, e.item.data("uid"));
                $scope.CheckRowsForClass();
            }
        });

    };

    $scope.MoveRowAtTop = function (uid) {

        $scope.MoveRowPositions($scope.selectedcheckboxcount, uid);
    };

    $scope.MoveRowAtBottom = function (uid) {
        var newIndex = $scope.InvLISortGrid.dataSource.total() - 1;
        $scope.MoveRowPositions(newIndex, uid);
    };

    $scope.MoveRowPositions = function (newIdx, ui) {
        var dataItem = $scope.InvLISortGrid.dataSource.getByUid(ui);
        $scope.InvLISortGrid.dataSource.remove(dataItem);
        $scope.InvLISortGrid.dataSource.insert(newIdx, dataItem);
    };

    $scope.sortBy = function (field, reverse, primer) {
        var key = primer ?
            function (x) { return primer(x[field]) } :
            function (x) { return x[field] };

        reverse = !reverse ? 1 : -1;

        return function (a, b) {
            return a = key(a), b = key(b), reverse * ((a > b) - (b > a));
        }
    };

    function TextToGridColumns(field) {
        switch (field) {
            case "Line Item Type":
                return 'TypeDesc';
            case "Compliance Code":
                return 'CompCode';
            case "Reduction Type":
                return 'ReductionTypeCd';
            case "Invoice Id":
                return 'InvoiceId';
            case "Matter Id":
                return 'MatterId';
            default:
                return field;
        }
    }

    $scope.ResetSorting = function (event) {
        var commaSeparatedSorting = JSON.parse(sessionStorage.getItem("invoiceLISortListOld"));
        

        if (commaSeparatedSorting != undefined && commaSeparatedSorting != null) {
            var itemArray = commaSeparatedSorting.split(',');
            if (typeof itemArray !== 'undefined' && itemArray.length > 0) {
                var sortingItemArray = [];

                for (var i = 0; i < itemArray.length; i++) {
                    var item = itemArray[i].split('~');
                    if (typeof item !== 'undefined' && item.length > 0) {
                        item[1] = item[1].trim();

                        sortingItemArray.push({ field: TextToGridColumns(item[0]), dir: item[1] });
                    }
                }

                var data = $scope.InvLISortGridOptions.dataSource.data();

                angular.forEach(data, function (v, k) {
                    v.Sequence = '-1';
                });
                
                for (var i = 0; i < sortingItemArray.length; i++) {
                    var filteredVal = tArry.filter(x=> $scope.GetGridColumnName(x.value) == sortingItemArray[i].field);
                    if (filteredVal.length > 0) {
                        angular.forEach(data, function (val, keys) {
                            if (val.InvoiceLIKey == filteredVal[0].value) {
                                val.Sequence = (i + 1).toString();
                                val.SortOrder = sortingItemArray[i].dir;
                            }
                        });
                    }
                }

                $scope.isSorting = false;
                $scope.InvLISortGrid.dataSource.data(data);
            }
        }        
    }

}]);